import type { FastifyReply, FastifyRequest } from 'fastify';
import { verifySessionToken } from './security.js';

export const SESSION_COOKIE = 'inclusivamente_session';

export function getAuthSecret(): string {
  return process.env.AUTH_SECRET ?? 'dev-secret-change-me-in-production';
}

declare module 'fastify' {
  interface FastifyRequest {
    educadorId?: string;
    educadorEmail?: string;
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const bearer = request.headers.authorization?.startsWith('Bearer ')
    ? request.headers.authorization.slice(7)
    : undefined;
  const token = bearer ?? request.cookies[SESSION_COOKIE];

  if (!token) {
    return reply.status(401).send({ error: 'Sessão não autenticada' });
  }

  const payload = verifySessionToken(token, getAuthSecret());
  if (!payload) {
    return reply.status(401).send({ error: 'Sessão inválida ou expirada' });
  }

  request.educadorId = payload.sub;
  request.educadorEmail = payload.email;
}
