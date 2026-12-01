import crypto from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { educadores } from '../db/schema.js';
import { hashPassword, verifySessionToken } from './security.js';
import {
  isNeonAuthEnabled,
  neonAuthGetSession,
  verifyNeonAuthJwt,
  type NeonAuthIdentity
} from './neon-auth.js';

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

async function resolveOrProvisionEducador(
  identity: NeonAuthIdentity
): Promise<{ id: string; email: string } | null> {
  const [byNeonId] = await db
    .select({ id: educadores.id, email: educadores.email })
    .from(educadores)
    .where(eq(educadores.neonAuthUserId, identity.sub));

  if (byNeonId) {
    return byNeonId;
  }

  const normalizedEmail = identity.email.trim().toLowerCase();
  if (!normalizedEmail) {
    return null;
  }

  const [byEmail] = await db
    .select({ id: educadores.id, email: educadores.email })
    .from(educadores)
    .where(eq(educadores.email, normalizedEmail));

  if (byEmail) {
    await db
      .update(educadores)
      .set({ neonAuthUserId: identity.sub })
      .where(eq(educadores.id, byEmail.id));
    return byEmail;
  }

  const nomeFallback = identity.name.trim() || normalizedEmail.split('@')[0] || 'Educador';
  const senhaHash = await hashPassword(crypto.randomBytes(24).toString('hex'));

  const [created] = await db
    .insert(educadores)
    .values({
      nome: nomeFallback.slice(0, 100),
      email: normalizedEmail,
      senhaHash,
      tipoPerfil: 'educador',
      neonAuthUserId: identity.sub
    })
    .returning({ id: educadores.id, email: educadores.email });

  return created ?? null;
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const bearer = request.headers.authorization?.startsWith('Bearer ')
    ? request.headers.authorization.slice(7)
    : undefined;

  if (bearer && isNeonAuthEnabled()) {
    const identity = await verifyNeonAuthJwt(bearer);
    if (identity) {
      const educador = await resolveOrProvisionEducador(identity);
      if (educador) {
        request.educadorId = educador.id;
        request.educadorEmail = educador.email;
        return;
      }
    }
  }

  const localToken = bearer ?? request.cookies[SESSION_COOKIE];
  if (localToken) {
    const payload = verifySessionToken(localToken, getAuthSecret());
    if (payload) {
      request.educadorId = payload.sub;
      request.educadorEmail = payload.email;
      return;
    }
  }

  if (isNeonAuthEnabled() && request.headers.cookie) {
    const identity = await neonAuthGetSession(request.headers.cookie, bearer);
    if (identity) {
      const educador = await resolveOrProvisionEducador(identity);
      if (educador) {
        request.educadorId = educador.id;
        request.educadorEmail = educador.email;
        return;
      }
    }
  }

  return reply.status(401).send({ error: 'Sessão não autenticada' });
}
