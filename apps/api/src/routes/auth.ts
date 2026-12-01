import type { FastifyInstance } from 'fastify';
import { and, eq, inArray, ne } from 'drizzle-orm';
import { z } from 'zod';
import {
  registerSchema,
  loginSchema,
  updateEducadorSchema
} from '@inclusivamente/shared';
import { db } from '../db/index.js';
import { educadores, perfisAluno, vinculosAluno } from '../db/schema.js';
import { hashPassword, verifyPassword, signSessionToken } from '../lib/security.js';
import { getAuthSecret, requireAuth, SESSION_COOKIE } from '../lib/auth-plugin.js';
import {
  isNeonAuthEnabled,
  neonAuthSignIn,
  neonAuthSignOut,
  neonAuthSignUp
} from '../lib/neon-auth.js';

const educadorPublicSelect = {
  id: educadores.id,
  nome: educadores.nome,
  email: educadores.email,
  tipoPerfil: educadores.tipoPerfil,
  criadoEm: educadores.criadoEm
};

function setSessionCookie(reply: { setCookie: Function }, id: string, email: string) {
  const token = signSessionToken({ sub: id, email }, getAuthSecret());
  reply.setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production'
  });
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { nome, email, senha, tipoPerfil } = parsed.data;
    const existing = await db
      .select({ id: educadores.id })
      .from(educadores)
      .where(eq(educadores.email, email));
    if (existing.length > 0) {
      return reply.status(409).send({ error: 'Este e-mail já está cadastrado' });
    }

    let neonAuthUserId: string | null = null;
    if (isNeonAuthEnabled()) {
      const neonRes = await neonAuthSignUp({ name: nome, email, password: senha });
      if (!neonRes.ok) {
        const status =
          neonRes.status === 409 || neonRes.status === 422
            ? 409
            : neonRes.status >= 400 && neonRes.status < 500
              ? neonRes.status
              : 400;
        return reply
          .status(status)
          .send({ error: neonRes.error ?? 'Não foi possível criar a conta' });
      }
      neonAuthUserId = neonRes.user?.id ?? null;
    }

    const senhaHash = await hashPassword(senha);
    const [created] = await db
      .insert(educadores)
      .values({ nome, email, senhaHash, tipoPerfil, neonAuthUserId })
      .returning(educadorPublicSelect);

    setSessionCookie(reply, created.id, created.email);

    return reply.status(201).send({ educador: created });
  });

  app.post('/api/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { email, senha } = parsed.data;

    if (isNeonAuthEnabled()) {
      const neonRes = await neonAuthSignIn({ email, password: senha });
      if (!neonRes.ok || !neonRes.user) {
        return reply.status(401).send({ error: 'E-mail ou senha incorretos' });
      }

      const neonId = neonRes.user.id;
      let [educador] = await db
        .select(educadorPublicSelect)
        .from(educadores)
        .where(eq(educadores.neonAuthUserId, neonId));

      if (!educador) {
        const [byEmail] = await db
          .select(educadorPublicSelect)
          .from(educadores)
          .where(eq(educadores.email, email));

        if (byEmail) {
          await db
            .update(educadores)
            .set({ neonAuthUserId: neonId })
            .where(eq(educadores.id, byEmail.id));
          educador = byEmail;
        } else {
          const senhaHash = await hashPassword(senha);
          const nome = (neonRes.user.name?.trim() || email.split('@')[0] || 'Educador').slice(0, 100);
          const [created] = await db
            .insert(educadores)
            .values({
              nome,
              email,
              senhaHash,
              tipoPerfil: 'educador',
              neonAuthUserId: neonId
            })
            .returning(educadorPublicSelect);
          educador = created;
        }
      }

      setSessionCookie(reply, educador.id, educador.email);
      return reply.send({ educador });
    }

    const [educador] = await db.select().from(educadores).where(eq(educadores.email, email));
    if (!educador || !(await verifyPassword(senha, educador.senhaHash))) {
      return reply.status(401).send({ error: 'E-mail ou senha incorretos' });
    }

    setSessionCookie(reply, educador.id, educador.email);

    return reply.send({
      educador: {
        id: educador.id,
        nome: educador.nome,
        email: educador.email,
        tipoPerfil: educador.tipoPerfil,
        criadoEm: educador.criadoEm
      }
    });
  });

  app.post('/api/auth/logout', async (request, reply) => {
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    if (isNeonAuthEnabled()) {
      await neonAuthSignOut(request.headers.authorization ?? request.headers.cookie);
    }
    return reply.send({ ok: true });
  });

  app.get('/api/auth/me', { preHandler: requireAuth }, async (request, reply) => {
    const [educador] = await db
      .select(educadorPublicSelect)
      .from(educadores)
      .where(eq(educadores.id, request.educadorId!));

    if (!educador) {
      return reply.status(404).send({ error: 'Educador não encontrado' });
    }
    return reply.send({ educador });
  });

  app.patch('/api/auth/me', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = updateEducadorSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { nome, email, senha, tipoPerfil } = parsed.data;
    const educadorId = request.educadorId!;

    if (email) {
      const existing = await db
        .select({ id: educadores.id })
        .from(educadores)
        .where(and(eq(educadores.email, email), ne(educadores.id, educadorId)));
      if (existing.length > 0) {
        return reply.status(409).send({ error: 'Este e-mail já está em uso' });
      }
    }

    const updates: Partial<{
      nome: string;
      email: string;
      senhaHash: string;
      tipoPerfil: string;
    }> = {};

    if (nome !== undefined) updates.nome = nome;
    if (email !== undefined) updates.email = email;
    if (tipoPerfil !== undefined) updates.tipoPerfil = tipoPerfil;
    if (senha !== undefined) updates.senhaHash = await hashPassword(senha);

    if (Object.keys(updates).length === 0) {
      const [current] = await db
        .select(educadorPublicSelect)
        .from(educadores)
        .where(eq(educadores.id, educadorId));
      if (!current) {
        return reply.status(404).send({ error: 'Educador não encontrado' });
      }
      return reply.send({ educador: current });
    }

    const [updated] = await db
      .update(educadores)
      .set(updates)
      .where(eq(educadores.id, educadorId))
      .returning(educadorPublicSelect);

    if (!updated) {
      return reply.status(404).send({ error: 'Educador não encontrado' });
    }

    if (email !== undefined) {
      setSessionCookie(reply, updated.id, updated.email);
    }

    return reply.send({ educador: updated });
  });

  const deleteAccountSchema = z.object({
    confirmacao: z.literal('InclusivaMente', {
      errorMap: () => ({ message: 'Digite exatamente InclusivaMente para confirmar a exclusão' })
    })
  });

  app.delete('/api/auth/me', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = deleteAccountSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'Digite exatamente InclusivaMente para confirmar a exclusão',
        details: parsed.error.flatten()
      });
    }

    const educadorId = request.educadorId!;

    await db.transaction(async (tx) => {
      const ownLinks = await tx
        .select({ alunoId: vinculosAluno.alunoId })
        .from(vinculosAluno)
        .where(eq(vinculosAluno.educadorId, educadorId));

      const ownAlunoIds = ownLinks.map((row) => row.alunoId);

      if (ownAlunoIds.length > 0) {
        const sharedLinks = await tx
          .select({ alunoId: vinculosAluno.alunoId })
          .from(vinculosAluno)
          .where(
            and(
              inArray(vinculosAluno.alunoId, ownAlunoIds),
              ne(vinculosAluno.educadorId, educadorId)
            )
          );

        const sharedSet = new Set(sharedLinks.map((row) => row.alunoId));
        const exclusiveAlunoIds = ownAlunoIds.filter((id) => !sharedSet.has(id));

        if (exclusiveAlunoIds.length > 0) {
          await tx.delete(perfisAluno).where(inArray(perfisAluno.id, exclusiveAlunoIds));
        }
      }

      await tx.delete(educadores).where(eq(educadores.id, educadorId));
    });

    if (isNeonAuthEnabled()) {
      await neonAuthSignOut(request.headers.authorization ?? request.headers.cookie);
    }

    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return reply.send({ ok: true });
  });
}
