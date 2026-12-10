import { NextRequest, NextResponse } from 'next/server';
import { addPasswordResetRequest } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  let body: { email?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
  }

  await addPasswordResetRequest(email);

  return NextResponse.json({
    ok: true,
    message:
      'Your password reset request has been logged. Automated email dispatch requires configuring an SMTP provider in your server environment.',
  });
}
