import { NextRequest, NextResponse } from 'next/server';
import { addContactSubmission } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  let body: { name?: unknown; email?: unknown; subject?: unknown; message?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: 'Please provide your name (2–80 characters).' }, { status: 400 });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
  }
  if (subject.length < 3 || subject.length > 140) {
    return NextResponse.json({ error: 'Please enter a brief subject (3–140 characters).' }, { status: 400 });
  }
  if (message.length < 10 || message.length > 2500) {
    return NextResponse.json({ error: 'Message must be between 10 and 2500 characters.' }, { status: 400 });
  }

  const submission = await addContactSubmission({ name, email, subject, message });
  return NextResponse.json({
    ok: true,
    referenceId: submission.id,
    message: 'Your inquiry has been received. Our support team will respond shortly.',
  });
}
