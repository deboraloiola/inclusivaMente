import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { registerSchema, loginSchema } from '@inclusivamente/shared';
import { db } from '../db/index.js';
import { educadores } from '../db/schema.js';
import { hashPassword, verifyPassword, signSessionToken } from '../lib/security.js';
import { getAuthSecret, requireAuth, SESSION_COOKIE } from '../lib/auth-plugin.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { nome, email, senha } = parsed.data;
    const existing = await db.select({ id: educadores.id }).from(educadores).where(eq(educadores.email, email));
    if (existing.length > 0) {
      return reply.status(409).send({ error: 'Este e-mail já está cadastrado' });
    }

    const senhaHash = await hashPassword(senha);
    const [created] = await db
      .insert(educadores)
      .values({ nome, email, senhaHash })
      .returning({
        id: educadores.id,
        nome: educadores.nome,
        email: educadores.email,
        criadoEm: educadores.criadoEm
      });

    const token = signSessionToken({ sub: created.id, email: created.email }, getAuthSecret());
    reply.setCookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production'
    });

    return reply.status(201).send({ educador: created });
  });

  app.post('/api/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { email, senha } = parsed.data;
    const [educador] = await db.select().from(educadores).where(eq(educadores.email, email));
    if (!educador || !(await verifyPassword(senha, educador.senhaHash))) {
      return reply.status(401).send({ error: 'E-mail ou senha incorretos' });
    }

    const token = signSessionToken({ sub: educador.id, email: educador.email }, getAuthSecret());
    reply.setCookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production'
    });

    return reply.send({
      educador: {
        id: educador.id,
        nome: educador.nome,
        email: educador.email,
        criadoEm: educador.criadoEm
      }
    });
  });

  app.post('/api/auth/logout', async (_request, reply) => {
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return reply.send({ ok: true });
  });

  app.get('/api/auth/me', { preHandler: requireAuth }, async (request, reply) => {
    const [educador] = await db
      .select({
        id: educadores.id,
        nome: educadores.nome,
        email: educadores.email,
        criadoEm: educadores.criadoEm
      })
      .from(educadores)
      .where(eq(educadores.id, request.educadorId!));

    if (!educador) {
      return reply.status(404).send({ error: 'Educador não encontrado' });
    }
    return reply.send({ educador });
  });
}
