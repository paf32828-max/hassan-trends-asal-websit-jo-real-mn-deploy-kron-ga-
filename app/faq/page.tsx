import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqAccordionClient } from '@/components/FaqAccordionClient';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getStaticPage } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage('faq');
  return {
    title: page?.seoTitle || 'Frequently Asked Questions',
    description: page?.seoDescription || 'Answers to common questions about Trends حسن.',
    alternates: { canonical: '/faq' },
  };
}

export default async function FaqPage() {
  const page = await getStaticPage('faq');

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="border-b border-slate-200 pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
            Help Center
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
            {page?.title || 'Frequently Asked Questions'}
          </h1>
          <p className="mt-3 text-base text-slate-600">
            {page?.subtitle ||
              'Clear answers on marketplace structure, affiliate transparency, and category management.'}
          </p>
        </div>

        <FaqAccordionClient />

        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#14213D]">Still have a question?</h2>
            <p className="text-sm text-slate-600">Reach out directly through our support inquiry form.</p>
          </div>
          <Link
            href="/contact"
            className="rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c] whitespace-nowrap"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
