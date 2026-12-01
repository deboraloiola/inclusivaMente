import './lib/load-env.js';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import { authRoutes } from './routes/auth.js';
import { alunosRoutes } from './routes/alunos.js';
import { progressoRoutes } from './routes/progresso.js';
import { configuracoesRoutes } from './routes/configuracoes.js';
import { sessoesRoutes } from './routes/sessoes.js';
import { desempenhoRoutes } from './routes/desempenho.js';

export function buildServer() {
  const app = Fastify({ logger: true });

  const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : true;

  app.register(cors, {
    origin: corsOrigin,
    credentials: true
  });
  app.register(cookie);

  app.get('/api/health', async () => ({ status: 'ok' }));
  app.register(authRoutes);
  app.register(alunosRoutes);
  app.register(progressoRoutes);
  app.register(configuracoesRoutes);
  app.register(sessoesRoutes);
  app.register(desempenhoRoutes);

  return app;
}

const isMain = process.argv[1]?.endsWith('server.js') || process.argv[1]?.endsWith('server.ts');
if (isMain) {
  const app = buildServer();
  const port = Number(process.env.PORT ?? 3001);
  app.listen({ port, host: '0.0.0.0' }).catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
}
