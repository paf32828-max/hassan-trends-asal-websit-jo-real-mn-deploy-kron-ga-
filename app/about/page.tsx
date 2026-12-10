import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('about');
  return {
    title: page?.seoTitle || 'About Us',
    description: page?.seoDescription || 'About Trends حسن.',
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const page = await getStaticPage('about');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
