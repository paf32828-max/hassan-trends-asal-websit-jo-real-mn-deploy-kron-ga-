import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, sanitizeUrl, verifyMutationOrigin } from '@/lib/auth';
import { createCategory, getCategories, getCategoryTree } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const [flat, tree] = await Promise.all([
    getCategories({ includeHidden: true }),
    getCategoryTree({ includeHidden: true }),
  ]);

  return NextResponse.json({ categories: flat, tree });
}

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  let body: {
    name?: unknown;
    slug?: unknown;
    parentId?: unknown;
    description?: unknown;
    iconName?: unknown;
    imageUrl?: unknown;
    isFeatured?: unknown;
    isPopular?: unknown;
    isHidden?: unknown;
    seoTitle?: unknown;
    seoDescription?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: 'Category name must be between 2 and 80 characters.' }, { status: 400 });
  }

  const parentId = typeof body.parentId === 'string' && body.parentId.trim() ? body.parentId.trim() : null;
  if (parentId) {
    const existingCats = await getCategories({ includeHidden: true });
    if (!existingCats.some((c) => c.id === parentId)) {
      return NextResponse.json({ error: 'Selected parent category does not exist.' }, { status: 400 });
    }
  }
  const imageUrl = typeof body.imageUrl === 'string' ? sanitizeUrl(body.imageUrl) : undefined;

  const created = await createCategory({
    name,
    slug: typeof body.slug === 'string' ? body.slug : undefined,
    parentId,
    description: typeof body.description === 'string' ? body.description.slice(0, 400) : undefined,
    iconName: typeof body.iconName === 'string' ? body.iconName.slice(0, 40) : 'Folder',
    imageUrl: imageUrl || undefined,
    isFeatured: Boolean(body.isFeatured),
    isPopular: Boolean(body.isPopular),
    isHidden: Boolean(body.isHidden),
    seoTitle: typeof body.seoTitle === 'string' ? body.seoTitle.slice(0, 120) : undefined,
    seoDescription: typeof body.seoDescription === 'string' ? body.seoDescription.slice(0, 260) : undefined,
  });

  return NextResponse.json({ ok: true, category: created }, { status: 201 });
}
