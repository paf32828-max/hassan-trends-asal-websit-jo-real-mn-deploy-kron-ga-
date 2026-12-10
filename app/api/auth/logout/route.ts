import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, verifyMutationOrigin } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
