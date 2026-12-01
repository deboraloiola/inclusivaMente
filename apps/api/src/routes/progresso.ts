import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { MODULOS_CATALOGO, saveProgressoSchema } from '@inclusivamente/shared';
import { db } from '../db/index.js';
import {
  conquistas,
  conquistasAluno,
  progressoAluno,
  resultadosAtividade,
  vinculosAluno
} from '../db/schema.js';
import { DEFAULT_CONQUISTAS } from '../db/seed.js';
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

    const novasConquistas: string[] = [];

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

      const primeiraMeta = DEFAULT_CONQUISTAS.find((item) => item.id === 'primeira-atividade') ?? {
        id: 'primeira-atividade',
        titulo: 'Primeiro Passo',
        descricao: 'Concluiu sua primeira atividade no InclusivaMente'
      };

      await db.insert(conquistas).values(primeiraMeta).onConflictDoNothing();

      const [unlockedPrimeira] = await db
        .insert(conquistasAluno)
        .values({
          alunoId,
          conquistaId: 'primeira-atividade'
        })
        .onConflictDoNothing()
        .returning({ conquistaId: conquistasAluno.conquistaId });

      if (unlockedPrimeira) {
        novasConquistas.push(unlockedPrimeira.conquistaId);
      }

      const moduloCatalogo = MODULOS_CATALOGO.find((item) => item.id === moduloId);
      if (moduloCatalogo && moduloCatalogo.fases.length > 0) {
        const progressoModulo = await db
          .select({ faseId: progressoAluno.faseId, concluido: progressoAluno.concluido })
          .from(progressoAluno)
          .where(and(eq(progressoAluno.alunoId, alunoId), eq(progressoAluno.moduloId, moduloId)));

        const completedIds = new Set(
          progressoModulo.filter((item) => item.concluido).map((item) => item.faseId)
        );
        const todasConcluidas = moduloCatalogo.fases.every((fase) => completedIds.has(fase.id));

        if (todasConcluidas) {
          const moduloConquistaId = `modulo-${moduloId}`;
          const moduloMeta = DEFAULT_CONQUISTAS.find((item) => item.id === moduloConquistaId) ?? {
            id: moduloConquistaId,
            titulo: `Concluiu ${moduloCatalogo.titulo}`,
            descricao: `Concluiu todas as fases da trilha ${moduloCatalogo.titulo}`
          };

          await db.insert(conquistas).values(moduloMeta).onConflictDoNothing();

          const [unlockedModulo] = await db
            .insert(conquistasAluno)
            .values({
              alunoId,
              conquistaId: moduloConquistaId
            })
            .onConflictDoNothing()
            .returning({ conquistaId: conquistasAluno.conquistaId });

          if (unlockedModulo) {
            novasConquistas.push(unlockedModulo.conquistaId);
          }
        }
      }
    }

    return reply.send({ progresso: saved, novasConquistas });
  });
}
