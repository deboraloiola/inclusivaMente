import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { saveProgressoSchema } from '@inclusivamente/shared';
import { db } from '../db/index.js';
import { progressoAluno, resultadosAtividade, vinculosAluno } from '../db/schema.js';
import { requireAuth } from '../lib/auth-plugin.js';

export async function progressoRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/api/progresso/:alunoId', async (request, reply) => {
    const { alunoId } = request.params as { alunoId: string };
    const [vinculo] = await db
      .select({ alunoId: vinculosAluno.alunoId })
      .from(vinculosAluno)
      .where(and(eq(vinculosAluno.educadorId, request.educadorId!), eq(vinculosAluno.alunoId, alunoId)));

    if (!vinculo) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const progresso = await db
      .select()
      .from(progressoAluno)
      .where(eq(progressoAluno.alunoId, alunoId));

    return reply.send({ progresso });
  });

  app.post('/api/progresso', async (request, reply) => {
    const parsed = saveProgressoSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Dados inválidos', details: parsed.error.flatten() });
    }

    const {
      alunoId,
      moduloId,
      faseId,
      exemplosConcluidos,
      concluido,
      tentativas,
      tempoSegundos,
      dicasUsadas
    } = parsed.data;
    const [vinculo] = await db
      .select({ alunoId: vinculosAluno.alunoId })
      .from(vinculosAluno)
      .where(and(eq(vinculosAluno.educadorId, request.educadorId!), eq(vinculosAluno.alunoId, alunoId)));

    if (!vinculo) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const [saved] = await db
      .insert(progressoAluno)
      .values({
        alunoId,
        moduloId,
        faseId,
        exemplosConcluidos,
        concluido,
        atualizadoEm: new Date()
      })
      .onConflictDoUpdate({
        target: [progressoAluno.alunoId, progressoAluno.moduloId, progressoAluno.faseId],
        set: {
          exemplosConcluidos,
          concluido,
          atualizadoEm: new Date()
        }
      })
      .returning();

    if (concluido) {
      await db.insert(resultadosAtividade).values({
        alunoId,
        moduloId,
        faseId,
        tentativas,
        tempoSegundos,
        dicasUsadas,
        concluido: true,
        detalhes: { exemplosConcluidos }
      });
    }

    return reply.send({ progresso: saved });
  });
}
