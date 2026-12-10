import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, verifyMutationOrigin } from '@/lib/auth';
import { getStaticPages, updateStaticPage } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const pages = await getStaticPages();
  return NextResponse.json({ pages });
}

export async function PATCH(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  if (!slug) {
    return NextResponse.json({ error: 'Page slug is required.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.title === 'string') patch.title = body.title.trim().slice(0, 120);
  if (typeof body.subtitle === 'string') patch.subtitle = body.subtitle.trim().slice(0, 260);
  if (typeof body.body === 'string') patch.body = body.body.trim().slice(0, 10000);
  if (typeof body.seoTitle === 'string') patch.seoTitle = body.seoTitle.trim().slice(0, 120);
  if (typeof body.seoDescription === 'string') patch.seoDescription = body.seoDescription.trim().slice(0, 260);

  const updated = await updateStaticPage(slug, patch);
  if (!updated) {
    return NextResponse.json({ error: 'Static page not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, page: updated });
}
