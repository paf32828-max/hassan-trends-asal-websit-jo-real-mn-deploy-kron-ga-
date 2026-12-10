import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('affiliate-disclosure');
  return {
    title: page?.seoTitle || 'Affiliate Disclosure',
    description: page?.seoDescription || 'Affiliate Disclosure for Trends حسن.',
    alternates: { canonical: '/affiliate-disclosure' },
  };
}

export default async function AffiliateDisclosurePage() {
  const page = await getStaticPage('affiliate-disclosure');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
