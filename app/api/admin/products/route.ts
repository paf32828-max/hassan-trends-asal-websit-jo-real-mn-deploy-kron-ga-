import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, sanitizeUrl, verifyMutationOrigin } from '@/lib/auth';
import { createAffiliateProduct, deleteAffiliateProduct, getProducts } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const products = await getProducts({ includeUnpublished: true });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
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

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const affiliateUrl = typeof body.affiliateUrl === 'string' ? sanitizeUrl(body.affiliateUrl) : '';
  const affiliatePlatform = typeof body.affiliatePlatform === 'string' ? body.affiliatePlatform.trim() : '';
  const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';

  if (title.length < 2 || !affiliateUrl || !categoryId || !affiliatePlatform) {
    return NextResponse.json(
      { error: 'Title, affiliate URL (http/https), affiliate platform, and category are required.' },
      { status: 400 }
    );
  }

  const originalPrice = Number(body.originalPrice) || 0;
  const affiliatePrice = Number(body.affiliatePrice) || 0;
  const images = Array.isArray(body.images)
    ? body.images.map((img) => (typeof img === 'string' ? sanitizeUrl(img) : '')).filter(Boolean)
    : [];

  const created = await createAffiliateProduct({
    title: title.slice(0, 160),
    description: description.slice(0, 2000),
    images,
    originalPrice,
    affiliatePrice,
    currency: typeof body.currency === 'string' ? body.currency.slice(0, 8) : 'USD',
    affiliateUrl,
    affiliatePlatform: affiliatePlatform.slice(0, 60),
    categoryId,
    availability:
      body.availability === 'out_of_stock' || body.availability === 'check_merchant'
        ? body.availability
        : 'in_stock',
    seoTitle: typeof body.seoTitle === 'string' ? body.seoTitle.slice(0, 120) : undefined,
    seoDescription: typeof body.seoDescription === 'string' ? body.seoDescription.slice(0, 260) : undefined,
    isPublished: body.isPublished !== false,
  });

  return NextResponse.json({ ok: true, product: created }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const id = req.nextUrl.searchParams.get('id')?.trim() || '';
  if (!id) {
    return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
  }
  const deleted = await deleteAffiliateProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
