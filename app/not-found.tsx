import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="font-mono-tabular text-sm font-semibold text-[#FCA311]">404</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The page or category you requested could not be located on Trends حسن. It may have been moved, renamed, or hidden by store administrators.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#FCA311]" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/categories"
            className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#14213D] hover:bg-[#F7F8FA]"
          >
            Browse All Categories
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
