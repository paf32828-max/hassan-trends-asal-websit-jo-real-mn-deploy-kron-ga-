import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, sanitizeUrl, verifyMutationOrigin } from '@/lib/auth';
import { getBanners, updateBanner } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const banners = await getBanners();
  return NextResponse.json({ banners });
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

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Banner ID is required.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.kicker === 'string') patch.kicker = body.kicker.trim().slice(0, 80);
  if (typeof body.title === 'string') patch.title = body.title.trim().slice(0, 160);
  if (typeof body.subtitle === 'string') patch.subtitle = body.subtitle.trim().slice(0, 500);
  if (typeof body.ctaLabel === 'string') patch.ctaLabel = body.ctaLabel.trim().slice(0, 60);
  if (typeof body.ctaHref === 'string') patch.ctaHref = sanitizeUrl(body.ctaHref) || '/categories';
  if (typeof body.imageUrl === 'string') patch.imageUrl = sanitizeUrl(body.imageUrl);
  if (typeof body.isActive === 'boolean') patch.isActive = body.isActive;

  const updated = await updateBanner(id, patch);
  if (!updated) {
    return NextResponse.json({ error: 'Banner not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, banner: updated });
}
