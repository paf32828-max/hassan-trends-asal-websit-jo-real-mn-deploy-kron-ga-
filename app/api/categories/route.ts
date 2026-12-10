import { NextRequest, NextResponse } from 'next/server';
import { getCategoryTree, searchCategories } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  if (q) {
    const matches = await searchCategories(q);
    return NextResponse.json({
      query: q,
      results: matches.slice(0, 24).map((m) => ({
        id: m.category.id,
        name: m.category.name,
        slug: m.category.slug,
        href: m.category.href,
        parentName: m.parentName,
        iconName: m.category.iconName,
        subCount: m.category.children.length,
      })),
    });
  }

  const tree = await getCategoryTree({ includeHidden: false });
  return NextResponse.json({ categories: tree });
}
