import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { StaticPageRecord } from '@/lib/db/models';

export function StaticEditorialPage({ page }: { page: StaticPageRecord }) {
  const paragraphs = page.body.split('\n\n').filter(Boolean);

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#14213D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Trends حسن</span>
        </Link>
        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="mt-3 text-base leading-relaxed text-slate-600">{page.subtitle}</p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10 space-y-5">
        {paragraphs.map((para, idx) => (
          <p
            key={idx}
            className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#222222]/90"
          >
            {para}
          </p>
        ))}
      </div>
    </article>
  );
}
