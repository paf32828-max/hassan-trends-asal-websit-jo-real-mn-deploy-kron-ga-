import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('return-refund-policy');
  return {
    title: page?.seoTitle || 'Return & Refund Policy',
    description: page?.seoDescription || 'Return & Refund Policy for Trends حسن.',
    alternates: { canonical: '/return-refund-policy' },
  };
}

export default async function ReturnRefundPolicyPage() {
  const page = await getStaticPage('return-refund-policy');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
