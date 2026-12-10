import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { findUserById, hasClaimedAdmin } from './db/repository';

if (typeof window !== 'undefined') {
  throw new Error('auth must only be imported on the server');
}

export const SESSION_COOKIE_NAME = 'trends_hasan_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const globalForSecret = globalThis as typeof globalThis & {
  __trendsSessionSecret?: string;
};

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalForSecret.__trendsSessionSecret) {
    globalForSecret.__trendsSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForSecret.__trendsSessionSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const fullPayload: SessionPayload = { ...payload, exp };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'customer') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionFromServer(): Promise<SessionPayload | null> {
  const headerStore = await headers();
  const authHeader = headerStore.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    const verified = verifySessionToken(bearerToken);
    if (verified) return verified;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const verified = verifySessionToken(authHeader.slice(7).trim());
    if (verified) return verified;
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieToken) return null;
  return verifySessionToken(cookieToken);
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.headers.append('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: NextResponse): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  res.headers.append('Set-Cookie', parts.join('; '));
}

export function verifyMutationOrigin(req: NextRequest): boolean {
  if (req.headers.get('x-requested-with') === 'XMLHttpRequest') {
    return true;
  }
  if (req.headers.get('authorization')?.startsWith('Bearer ')) {
    return true;
  }
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin || !host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export async function isEnvAdminConfigured(): Promise<boolean> {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export async function isAdminInitialized(): Promise<boolean> {
  if (await isEnvAdminConfigured()) return true;
  return hasClaimedAdmin();
}

export function verifyEnvAdminCredentials(email: string, password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass) return false;
  const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@trendshasan.com').toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== envEmail) return false;

  const passBuf = Buffer.from(password);
  const envBuf = Buffer.from(envPass);
  if (passBuf.length !== envBuf.length) return false;
  return crypto.timingSafeEqual(passBuf, envBuf);
}

export async function requireAdmin(req: NextRequest): Promise<{
  ok: true;
  session: SessionPayload;
} | {
  ok: false;
  response: NextResponse;
}> {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized admin access.' }, { status: 401 }),
    };
  }
  if (session.sub !== 'env-admin') {
    const user = await findUserById(session.sub);
    if (!user || user.role !== 'admin') {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Administrator session is no longer valid.' }, { status: 401 }),
      };
    }
  }
  return { ok: true, session };
}

export async function requireCustomerOrAdmin(req: NextRequest): Promise<{
  ok: true;
  session: SessionPayload;
} | {
  ok: false;
  response: NextResponse;
}> {
  const session = getSessionFromRequest(req);
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }
  if (session.role === 'customer') {
    const user = await findUserById(session.sub);
    if (!user) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Session user no longer exists.' }, { status: 401 }),
      };
    }
  }
  return { ok: true, session };
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
