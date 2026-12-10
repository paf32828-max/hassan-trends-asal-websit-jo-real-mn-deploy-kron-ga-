import { NextRequest, NextResponse } from 'next/server';
import { addNewsletterSubscriber } from '@/lib/db/repository';

export async function POST(req: NextRequest) {
  let body: { email?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const result = await addNewsletterSubscriber(email);
  return NextResponse.json({
    ok: true,
    alreadySubscribed: result.alreadySubscribed,
    message: result.alreadySubscribed
      ? 'This email is already subscribed to Trends حسن updates.'
      : 'Thank you for subscribing to Trends حسن.',
  });
}
