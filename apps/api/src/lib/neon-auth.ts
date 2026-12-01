import { createRemoteJWKSet, jwtVerify } from 'jose';

export interface NeonAuthIdentity {
  sub: string;
  email: string;
  name: string;
}

export interface NeonAuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface NeonAuthResponse {
  ok: boolean;
  status: number;
  user?: NeonAuthUser;
  token?: string;
  error?: string;
}

let cachedJwksUrl: string | null = null;
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

export function getNeonAuthBaseUrl(): string {
  return (process.env.NEON_AUTH_BASE_URL ?? '').trim().replace(/\/+$/, '');
}

export function isNeonAuthEnabled(): boolean {
  return getNeonAuthBaseUrl().length > 0;
}

function getNeonAuthOrigin(baseUrl: string): string {
  const configured = (process.env.CORS_ORIGIN ?? '').split(',')[0]?.trim() ?? '';
  if (configured.startsWith('http://') || configured.startsWith('https://')) {
    return configured.replace(/\/+$/, '');
  }
  const vercelUrl = (process.env.VERCEL_URL ?? '').trim();
  if (vercelUrl) {
    return vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`;
  }
  return new URL(baseUrl).origin;
}

function getJwks(baseUrl: string): ReturnType<typeof createRemoteJWKSet> {
  const jwksUrl = `${baseUrl}/.well-known/jwks.json`;
  if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
    cachedJwksUrl = jwksUrl;
    cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
  }
  return cachedJwks;
}

export async function verifyNeonAuthJwt(token: string): Promise<NeonAuthIdentity | null> {
  const baseUrl = getNeonAuthBaseUrl();
  if (!baseUrl) return null;

  try {
    const jwks = getJwks(baseUrl);
    const { payload } = await jwtVerify(token, jwks, {
      issuer: new URL(baseUrl).origin
    });
    const sub = typeof payload.sub === 'string' ? payload.sub : '';
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    const name = typeof payload.name === 'string' ? payload.name : '';
    if (!sub) return null;
    return { sub, email, name };
  } catch {
    return null;
  }
}

async function parseNeonResponse(res: Response): Promise<NeonAuthResponse> {
  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const rawUser = body.user as Record<string, unknown> | undefined;
  const user: NeonAuthUser | undefined =
    rawUser && typeof rawUser.id === 'string' && typeof rawUser.email === 'string'
      ? {
          id: rawUser.id,
          email: rawUser.email.toLowerCase(),
          name: typeof rawUser.name === 'string' ? rawUser.name : undefined
        }
      : undefined;

  const token = typeof body.token === 'string' ? body.token : undefined;
  const error =
    typeof body.message === 'string'
      ? body.message
      : typeof body.error === 'string'
        ? body.error
        : undefined;

  return {
    ok: res.ok,
    status: res.status,
    user,
    token,
    error
  };
}

export async function neonAuthSignUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<NeonAuthResponse> {
  const baseUrl = getNeonAuthBaseUrl();
  const res = await fetch(`${baseUrl}/sign-up/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: getNeonAuthOrigin(baseUrl)
    },
    body: JSON.stringify(input)
  });
  return parseNeonResponse(res);
}

export async function neonAuthSignIn(input: {
  email: string;
  password: string;
}): Promise<NeonAuthResponse> {
  const baseUrl = getNeonAuthBaseUrl();
  const res = await fetch(`${baseUrl}/sign-in/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: getNeonAuthOrigin(baseUrl)
    },
    body: JSON.stringify(input)
  });
  return parseNeonResponse(res);
}

export async function neonAuthSignOut(cookieOrBearer?: string): Promise<void> {
  const baseUrl = getNeonAuthBaseUrl();
  if (!baseUrl) return;

  const headers: Record<string, string> = {
    Origin: getNeonAuthOrigin(baseUrl)
  };
  if (cookieOrBearer) {
    if (cookieOrBearer.startsWith('Bearer ')) {
      headers.Authorization = cookieOrBearer;
    } else {
      headers.Cookie = cookieOrBearer;
    }
  }

  try {
    await fetch(`${baseUrl}/sign-out`, {
      method: 'POST',
      headers
    });
  } catch {
    return;
  }
}

export async function neonAuthGetSession(
  cookieHeader?: string,
  bearer?: string
): Promise<NeonAuthIdentity | null> {
  const baseUrl = getNeonAuthBaseUrl();
  if (!baseUrl) return null;

  const headers: Record<string, string> = {};
  if (cookieHeader) headers.Cookie = cookieHeader;
  if (bearer) headers.Authorization = bearer.startsWith('Bearer ') ? bearer : `Bearer ${bearer}`;

  try {
    const res = await fetch(`${baseUrl}/get-session`, {
      method: 'GET',
      headers
    });
    if (!res.ok) return null;

    const body = (await res.json()) as {
      user?: { id?: string; email?: string; name?: string };
    } | null;

    const user = body?.user;
    if (!user?.id) return null;

    return {
      sub: user.id,
      email: (user.email ?? '').toLowerCase(),
      name: user.name ?? ''
    };
  } catch {
    return null;
  }
}
