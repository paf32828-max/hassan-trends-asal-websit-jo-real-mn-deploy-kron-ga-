import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie, hashPassword, signSessionToken, verifyMutationOrigin } from '@/lib/auth';
import { createUser, findUserByEmail } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: 'Please enter your full name (2–80 characters).' }, { status: 400 });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const passwordHash = hashPassword(password);
  const user = await createUser({
    name,
    email,
    passwordHash,
    role: 'customer',
  });

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'customer',
  });

  const res = NextResponse.json({
    ok: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: 'customer' },
  });
  attachSessionCookie(res, token);
  return res;
}
