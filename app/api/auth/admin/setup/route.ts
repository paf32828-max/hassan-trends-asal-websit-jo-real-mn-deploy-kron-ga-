import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  hashPassword,
  isEnvAdminConfigured,
  signSessionToken,
  verifyMutationOrigin,
} from '@/lib/auth';
import { createUser, findUserByEmail, hasClaimedAdmin } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  if ((await isEnvAdminConfigured()) || (await hasClaimedAdmin())) {
    return NextResponse.json(
      { error: 'Admin account is already configured. Please sign in.' },
      { status: 409 }
    );
  }

  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : 'Store Administrator';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !email.includes('@') || email.length > 120) {
    return NextResponse.json({ error: 'Please provide a valid admin email address.' }, { status: 400 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Admin password must be between 8 and 128 characters.' }, { status: 400 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const passwordHash = hashPassword(password);
  const adminUser = await createUser({
    name: name || 'Store Administrator',
    email,
    passwordHash,
    role: 'admin',
  });

  const token = signSessionToken({
    sub: adminUser.id,
    email: adminUser.email,
    name: adminUser.name,
    role: 'admin',
  });

  const res = NextResponse.json({
    ok: true,
    token,
    admin: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: 'admin' },
  });
  attachSessionCookie(res, token);
  return res;
}
