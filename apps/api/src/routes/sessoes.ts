import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { sessoesAr, sessoesUso, vinculosAluno } from '../db/schema.js';
import { requireAuth } from '../lib/auth-plugin.js';

const createSessaoSchema = z.object({
  alunoId: z.string().uuid()
});

const uuidParamSchema = z.object({
  id: z.string().uuid()
});

const createSessaoArSchema = z.object({
  sessaoUsoId: z.string().uuid(),
  modoVisual: z.enum(['mesa-3d', 'webar', 'vr-box']),
  fallbackAcionado: z.boolean().default(false)
});

async function hasAlunoAccess(educadorId: string, alunoId: string): Promise<boolean> {
  const [vinculo] = await db
    .select({ alunoId: vinculosAluno.alunoId })
    .from(vinculosAluno)
    .where(and(eq(vinculosAluno.educadorId, educadorId), eq(vinculosAluno.alunoId, alunoId)));
  return Boolean(vinculo);
}

export async function sessoesRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.post('/api/sessoes', async (request, reply) => {
    const parsed = createSessaoSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { alunoId } = parsed.data;
    if (!(await hasAlunoAccess(request.educadorId!, alunoId))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const [sessao] = await db.insert(sessoesUso).values({ alunoId }).returning();
    return reply.status(201).send({ sessao });
  });

  app.patch('/api/sessoes/:id/encerrar', async (request, reply) => {
    const parsedParams = uuidParamSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({ error: 'Identificador de sessão inválido' });
    }

    const { id } = parsedParams.data;
    const [sessao] = await db
      .select({ id: sessoesUso.id, alunoId: sessoesUso.alunoId })
      .from(sessoesUso)
      .where(eq(sessoesUso.id, id));

    if (!sessao) {
      return reply.status(404).send({ error: 'Sessão não encontrada' });
    }

    if (!(await hasAlunoAccess(request.educadorId!, sessao.alunoId))) {
      return reply.status(403).send({ error: 'Acesso não permitido a esta sessão' });
    }

    await db
      .update(sessoesUso)
      .set({ encerradaEm: new Date() })
      .where(eq(sessoesUso.id, id));

    return reply.send({ ok: true });
  });

  app.post('/api/sessoes-ar', async (request, reply) => {
    const parsed = createSessaoArSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const { sessaoUsoId, modoVisual, fallbackAcionado } = parsed.data;
    const [sessao] = await db
      .select({ id: sessoesUso.id, alunoId: sessoesUso.alunoId })
      .from(sessoesUso)
      .where(eq(sessoesUso.id, sessaoUsoId));

    if (!sessao) {
      return reply.status(404).send({ error: 'Sessão de uso não encontrada' });
    }

    if (!(await hasAlunoAccess(request.educadorId!, sessao.alunoId))) {
      return reply.status(403).send({ error: 'Acesso não permitido a esta sessão' });
    }

    const [sessaoAr] = await db
      .insert(sessoesAr)
      .values({ sessaoUsoId, modoVisual, fallbackAcionado })
      .returning();

    return reply.status(201).send({ sessaoAr });
  });
}
