import type { Metadata } from 'next';
import { CategoriesDirectoryClient } from '@/components/CategoriesDirectoryClient';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getCategoryTree } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Categories',
  description:
    'Browse all 24 global shopping departments and hundreds of subcategories on Trends حسن.',
  alternates: { canonical: '/categories' },
};

export default async function AllCategoriesPage() {
  const categories = await getCategoryTree({ includeHidden: false });

  return (
    <StorefrontShell>
      <CategoriesDirectoryClient categories={categories} />
    </StorefrontShell>
  );
}
