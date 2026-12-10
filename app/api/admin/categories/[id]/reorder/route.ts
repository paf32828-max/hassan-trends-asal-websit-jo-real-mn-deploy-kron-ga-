import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, verifyMutationOrigin } from '@/lib/auth';
import { reorderCategory } from '@/lib/db/repository';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: { direction?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (body.direction !== 'up' && body.direction !== 'down') {
    return NextResponse.json({ error: 'Direction must be up or down.' }, { status: 400 });
  }

  const changed = await reorderCategory(id, body.direction);
  return NextResponse.json({ ok: true, changed });
}
