import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import {
  createAlunoSchema,
  updateAlunoSchema,
  DEFAULT_PREFERENCIAS,
  preferenciaSensorialSchema
} from '@inclusivamente/shared';
import { db } from '../db/index.js';
import {
  consentimentosLgpd,
  perfisAluno,
  preferenciasSensoriais,
  vinculosAluno
} from '../db/schema.js';
import { requireAuth } from '../lib/auth-plugin.js';

async function hasAlunoAccess(educadorId: string, alunoId: string): Promise<boolean> {
  const [vinculo] = await db
    .select({ alunoId: vinculosAluno.alunoId })
    .from(vinculosAluno)
    .where(and(eq(vinculosAluno.educadorId, educadorId), eq(vinculosAluno.alunoId, alunoId)));
  return Boolean(vinculo);
}

export async function alunosRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/api/alunos', async (request, reply) => {
    const rows = await db
      .select({
        id: perfisAluno.id,
        nomeApelido: perfisAluno.nomeApelido,
        faixaEtaria: perfisAluno.faixaEtaria,
        avatarId: perfisAluno.avatarId,
        criadoEm: perfisAluno.criadoEm
      })
      .from(vinculosAluno)
      .innerJoin(perfisAluno, eq(vinculosAluno.alunoId, perfisAluno.id))
      .where(eq(vinculosAluno.educadorId, request.educadorId!));

    return reply.send({ alunos: rows });
  });

  app.post('/api/alunos', async (request, reply) => {
    const parsed = createAlunoSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { nomeApelido, faixaEtaria, avatarId, consentimentoLgpd, versaoTermo } = parsed.data;
    const educadorId = request.educadorId!;

    const created = await db.transaction(async (tx) => {
      const [aluno] = await tx
        .insert(perfisAluno)
        .values({ nomeApelido, faixaEtaria, avatarId })
        .returning();

      await tx.insert(vinculosAluno).values({
        educadorId,
        alunoId: aluno.id,
        papel: 'mediador'
      });

      await tx.insert(consentimentosLgpd).values({
        educadorId,
        alunoId: aluno.id,
        aceito: consentimentoLgpd,
        versaoTermo
      });

      await tx.insert(preferenciasSensoriais).values({
        alunoId: aluno.id,
        ...DEFAULT_PREFERENCIAS
      });

      return aluno;
    });

    return reply.status(201).send({ aluno: created });
  });

  app.patch('/api/alunos/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const parsed = updateAlunoSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { nomeApelido, faixaEtaria, avatarId } = parsed.data;
    const updates: Partial<{
      nomeApelido: string;
      faixaEtaria: string;
      avatarId: string;
    }> = {};

    if (nomeApelido !== undefined) updates.nomeApelido = nomeApelido;
    if (faixaEtaria !== undefined) updates.faixaEtaria = faixaEtaria;
    if (avatarId !== undefined) updates.avatarId = avatarId;

    if (Object.keys(updates).length === 0) {
      const [current] = await db
        .select({
          id: perfisAluno.id,
          nomeApelido: perfisAluno.nomeApelido,
          faixaEtaria: perfisAluno.faixaEtaria,
          avatarId: perfisAluno.avatarId,
          criadoEm: perfisAluno.criadoEm
        })
        .from(perfisAluno)
        .where(eq(perfisAluno.id, id));
      if (!current) {
        return reply.status(404).send({ error: 'Perfil não encontrado' });
      }
      return reply.send({ aluno: current });
    }

    const [updated] = await db
      .update(perfisAluno)
      .set(updates)
      .where(eq(perfisAluno.id, id))
      .returning({
        id: perfisAluno.id,
        nomeApelido: perfisAluno.nomeApelido,
        faixaEtaria: perfisAluno.faixaEtaria,
        avatarId: perfisAluno.avatarId,
        criadoEm: perfisAluno.criadoEm
      });

    if (!updated) {
      return reply.status(404).send({ error: 'Perfil não encontrado' });
    }

    return reply.send({ aluno: updated });
  });

  app.delete('/api/alunos/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    await db.delete(perfisAluno).where(eq(perfisAluno.id, id));
    return reply.send({ ok: true });
  });

  app.get('/api/alunos/:id/preferencias', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const [prefs] = await db
      .select()
      .from(preferenciasSensoriais)
      .where(eq(preferenciasSensoriais.alunoId, id));

    return reply.send({ preferencias: prefs ?? DEFAULT_PREFERENCIAS });
  });

  app.put('/api/alunos/:id/preferencias', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const parsed = preferenciaSensorialSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Preferências inválidas', details: parsed.error.flatten() });
    }

    const data = parsed.data;
    const [updated] = await db
      .insert(preferenciasSensoriais)
      .values({
        alunoId: id,
        ...data,
        atualizadoEm: new Date()
      })
      .onConflictDoUpdate({
        target: preferenciasSensoriais.alunoId,
        set: {
          ...data,
          atualizadoEm: new Date()
        }
      })
      .returning();

    return reply.send({ preferencias: updated });
  });
}
