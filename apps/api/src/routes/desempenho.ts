import type { FastifyInstance } from 'fastify';
import { and, desc, eq, gte } from 'drizzle-orm';
import { z } from 'zod';
import { MODULOS_CATALOGO } from '@inclusivamente/shared';
import { db } from '../db/index.js';
import {
  conquistas,
  conquistasAluno,
  progressoAluno,
  resultadosAtividade,
  sessoesUso,
  vinculosAluno
} from '../db/schema.js';
import { DEFAULT_CONQUISTAS } from '../db/seed.js';
import { requireAuth } from '../lib/auth-plugin.js';

const periodoQuerySchema = z.object({
  periodo: z.enum(['7d', '30d', 'all']).default('all')
});

async function hasAlunoAccess(educadorId: string, alunoId: string): Promise<boolean> {
  const [vinculo] = await db
    .select({ alunoId: vinculosAluno.alunoId })
    .from(vinculosAluno)
    .where(and(eq(vinculosAluno.educadorId, educadorId), eq(vinculosAluno.alunoId, alunoId)));
  return Boolean(vinculo);
}

function getPeriodoStart(periodo: '7d' | '30d' | 'all'): Date | null {
  if (periodo === '7d') {
    return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  }
  if (periodo === '30d') {
    return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }
  return null;
}

export async function desempenhoRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/api/alunos/:id/desempenho', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const parsedQuery = periodoQuerySchema.safeParse(request.query ?? {});
    if (!parsedQuery.success) {
      return reply.status(400).send({ error: 'Parâmetro de período inválido' });
    }

    const { periodo } = parsedQuery.data;
    const since = getPeriodoStart(periodo);

    const progresso = await db
      .select()
      .from(progressoAluno)
      .where(eq(progressoAluno.alunoId, id));

    const resultadosWhere = since
      ? and(eq(resultadosAtividade.alunoId, id), gte(resultadosAtividade.registradoEm, since))
      : eq(resultadosAtividade.alunoId, id);

    const resultados = await db
      .select()
      .from(resultadosAtividade)
      .where(resultadosWhere)
      .orderBy(desc(resultadosAtividade.registradoEm));

    const sessoesWhere = since
      ? and(eq(sessoesUso.alunoId, id), gte(sessoesUso.iniciadaEm, since))
      : eq(sessoesUso.alunoId, id);

    const sessoes = await db.select().from(sessoesUso).where(sessoesWhere);

    const atividadesRealizadas = resultados.length;

    let taxaAcertos = 0;
    if (resultados.length > 0) {
      const totalTentativas = resultados.reduce((acc, item) => acc + Math.max(1, item.tentativas), 0);
      const totalConcluidas = resultados.filter((item) => item.concluido).length;
      taxaAcertos = Math.min(100, Math.round((totalConcluidas / totalTentativas) * 100));
    }

    const now = new Date();
    let tempoUsoMinutos = 0;
    if (sessoes.length > 0) {
      const totalMs = sessoes.reduce((acc, sessao) => {
        const end = sessao.encerradaEm ?? now;
        return acc + Math.max(0, end.getTime() - sessao.iniciadaEm.getTime());
      }, 0);
      tempoUsoMinutos = Math.round(totalMs / 60000);
    } else if (resultados.length > 0) {
      const totalSegundos = resultados.reduce((acc, item) => acc + Math.max(0, item.tempoSegundos), 0);
      tempoUsoMinutos = Math.round(totalSegundos / 60);
    }

    const evolucaoPorModulo = MODULOS_CATALOGO.map((modulo) => {
      const totalFases = modulo.fases.length;
      const fasesConcluidas = Math.min(
        totalFases,
        progresso.filter((item) => item.moduloId === modulo.id && item.concluido).length
      );
      const percentual = totalFases > 0 ? Math.min(100, Math.round((fasesConcluidas / totalFases) * 100)) : 0;
      const atividadesNoPeriodo = resultados.filter((item) => item.moduloId === modulo.id).length;

      return {
        moduloId: modulo.id,
        titulo: modulo.titulo,
        fasesConcluidas,
        totalFases,
        percentual,
        atividadesNoPeriodo
      };
    });

    const ultimasAtividades = resultados.slice(0, 10).map((item) => ({
      id: item.id,
      moduloId: item.moduloId,
      faseId: item.faseId,
      tentativas: item.tentativas,
      tempoSegundos: item.tempoSegundos,
      dicasUsadas: item.dicasUsadas,
      concluido: item.concluido,
      registradoEm: item.registradoEm.toISOString()
    }));

    return reply.send({
      desempenho: {
        periodo,
        atividadesRealizadas,
        taxaAcertos,
        tempoUsoMinutos,
        evolucaoPorModulo,
        ultimasAtividades
      }
    });
  });

  app.get('/api/alunos/:id/conquistas', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    await db.insert(conquistas).values([...DEFAULT_CONQUISTAS]).onConflictDoNothing();

    const rows = await db
      .select({
        id: conquistas.id,
        titulo: conquistas.titulo,
        descricao: conquistas.descricao,
        desbloqueadaEm: conquistasAluno.desbloqueadaEm
      })
      .from(conquistas)
      .leftJoin(
        conquistasAluno,
        and(eq(conquistasAluno.conquistaId, conquistas.id), eq(conquistasAluno.alunoId, id))
      );

    const mapped = rows.map((row) => ({
      id: row.id,
      titulo: row.titulo,
      descricao: row.descricao,
      desbloqueada: row.desbloqueadaEm !== null,
      desbloqueadaEm: row.desbloqueadaEm ? row.desbloqueadaEm.toISOString() : null
    }));

    return reply.send({ conquistas: mapped });
  });
}
