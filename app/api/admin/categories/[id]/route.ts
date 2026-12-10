import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, sanitizeUrl, verifyMutationOrigin } from '@/lib/auth';
import { deleteCategoryAndDescendants, updateCategory } from '@/lib/db/repository';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.name === 'string') {
    const clean = body.name.trim();
    if (clean.length < 2 || clean.length > 80) {
      return NextResponse.json({ error: 'Category name must be 2–80 characters.' }, { status: 400 });
    }
    patch.name = clean;
  }
  if (typeof body.slug === 'string') patch.slug = body.slug.trim();
  if (typeof body.description === 'string') patch.description = body.description.trim().slice(0, 400);
  if (typeof body.iconName === 'string') patch.iconName = body.iconName.trim().slice(0, 40);
  if (typeof body.imageUrl === 'string') patch.imageUrl = sanitizeUrl(body.imageUrl);
  if (typeof body.isHidden === 'boolean') patch.isHidden = body.isHidden;
  if (typeof body.isFeatured === 'boolean') patch.isFeatured = body.isFeatured;
  if (typeof body.isPopular === 'boolean') patch.isPopular = body.isPopular;
  if (typeof body.order === 'number' && Number.isFinite(body.order)) patch.order = body.order;
  if (typeof body.seoTitle === 'string') patch.seoTitle = body.seoTitle.trim().slice(0, 120);
  if (typeof body.seoDescription === 'string') patch.seoDescription = body.seoDescription.trim().slice(0, 260);

  const updated = await updateCategory(id, patch);
  if (!updated) {
    return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, category: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const deleted = await deleteCategoryAndDescendants(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
