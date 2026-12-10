import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('privacy-policy');
  return {
    title: page?.seoTitle || 'Privacy Policy',
    description: page?.seoDescription || 'Privacy Policy for Trends حسن.',
    alternates: { canonical: '/privacy-policy' },
  };
}

export default async function PrivacyPolicyPage() {
  const page = await getStaticPage('privacy-policy');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
