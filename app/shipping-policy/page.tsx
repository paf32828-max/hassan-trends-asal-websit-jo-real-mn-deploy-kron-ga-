import type { Metadata } from 'next';
import { StaticEditorialPage } from '@/components/StaticEditorialPage';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('shipping-policy');
  return {
    title: page?.seoTitle || 'Shipping Policy',
    description: page?.seoDescription || 'Shipping Policy for Trends حسن.',
    alternates: { canonical: '/shipping-policy' },
  };
}

export default async function ShippingPolicyPage() {
  const page = await getStaticPage('shipping-policy');
  if (!page) notFound();
  return (
    <StorefrontShell>
      <StaticEditorialPage page={page} />
    </StorefrontShell>
  );
}
