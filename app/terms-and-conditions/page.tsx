import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('terms-and-conditions');
  return {
    title: page?.seoTitle || 'Terms & Conditions',
    description: page?.seoDescription || 'Terms & Conditions for Trends حسن.',
    alternates: { canonical: '/terms-and-conditions' },
  };
}

export default async function TermsPage() {
  const page = await getStaticPage('terms-and-conditions');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
