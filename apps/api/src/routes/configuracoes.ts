import type { FastifyInstance } from 'fastify';
import { and, eq } from 'drizzle-orm';
import { moduloPlanoConfigSchema } from '@inclusivamente/shared';
import { db } from '../db/index.js';
import { configuracoesAtividade, vinculosAluno } from '../db/schema.js';
import { requireAuth } from '../lib/auth-plugin.js';

const PLANO_FASE_ID = '__plano__';

async function hasAlunoAccess(educadorId: string, alunoId: string): Promise<boolean> {
  const [vinculo] = await db
    .select({ alunoId: vinculosAluno.alunoId })
    .from(vinculosAluno)
    .where(and(eq(vinculosAluno.educadorId, educadorId), eq(vinculosAluno.alunoId, alunoId)));
  return Boolean(vinculo);
}

export async function configuracoesRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/api/alunos/:id/configuracoes', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const configuracoes = await db
      .select({
        moduloId: configuracoesAtividade.moduloId,
        faseId: configuracoesAtividade.faseId,
        ritmo: configuracoesAtividade.ritmo,
        parametros: configuracoesAtividade.parametros,
        atualizadoEm: configuracoesAtividade.atualizadoEm
      })
      .from(configuracoesAtividade)
      .where(eq(configuracoesAtividade.alunoId, id));

    return reply.send({ configuracoes });
  });

  app.put('/api/alunos/:id/configuracoes/:moduloId', async (request, reply) => {
    const { id, moduloId } = request.params as { id: string; moduloId: string };
    if (!(await hasAlunoAccess(request.educadorId!, id))) {
      return reply.status(403).send({ error: 'Acesso não permitido a este perfil' });
    }

    const parsed = moduloPlanoConfigSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Configuração inválida', details: parsed.error.flatten() });
    }

    const data = parsed.data;
    const parametros: Record<string, unknown> = {
      moduloId,
      modoVisual: data.modoVisual,
      ritmo: data.ritmo,
      fases: data.fases
    };

    const [configuracao] = await db
      .insert(configuracoesAtividade)
      .values({
        alunoId: id,
        moduloId,
        faseId: PLANO_FASE_ID,
        ritmo: data.ritmo,
        parametros,
        atualizadoEm: new Date()
      })
      .onConflictDoUpdate({
        target: [
          configuracoesAtividade.alunoId,
          configuracoesAtividade.moduloId,
          configuracoesAtividade.faseId
        ],
        set: {
          ritmo: data.ritmo,
          parametros,
          atualizadoEm: new Date()
        }
      })
      .returning({
        moduloId: configuracoesAtividade.moduloId,
        faseId: configuracoesAtividade.faseId,
        ritmo: configuracoesAtividade.ritmo,
        parametros: configuracoesAtividade.parametros,
        atualizadoEm: configuracoesAtividade.atualizadoEm
      });

    return reply.send({ configuracao });
  });
}
