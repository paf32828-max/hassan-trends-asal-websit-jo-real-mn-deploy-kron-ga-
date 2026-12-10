import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  isEnvAdminConfigured,
  signSessionToken,
  verifyEnvAdminCredentials,
  verifyMutationOrigin,
  verifyPassword,
} from '@/lib/auth';
import { findUserByEmail } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  if (await isEnvAdminConfigured()) {
    if (!verifyEnvAdminCredentials(email, password)) {
      return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401 });
    }
    const token = signSessionToken({
      sub: 'env-admin',
      email,
      name: 'Store Administrator',
      role: 'admin',
    });
    const res = NextResponse.json({
      ok: true,
      token,
      admin: { id: 'env-admin', name: 'Store Administrator', email, role: 'admin' },
    });
    attachSessionCookie(res, token);
    return res;
  }

  const user = await findUserByEmail(email);
  if (!user || user.role !== 'admin' || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401 });
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'admin',
  });

  const res = NextResponse.json({
    ok: true,
    token,
    admin: { id: user.id, name: user.name, email: user.email, role: 'admin' },
  });
  attachSessionCookie(res, token);
  return res;
}
