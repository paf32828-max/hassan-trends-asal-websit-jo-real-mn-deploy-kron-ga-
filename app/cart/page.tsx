import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review your Trends حسن shopping cart architecture.',
  alternates: { canonical: '/cart' },
};

export default function CartPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="border-b border-slate-200 pb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">Order Summary</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#14213D]">Shopping Cart</h1>
          </div>
          <Link
            href="/checkout"
            className="text-xs font-semibold text-[#14213D] hover:text-[#FCA311] underline underline-offset-4"
          >
            Preview Checkout Architecture
          </Link>
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F8FA] text-[#14213D]">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-[#14213D]">
            Your Shopping Cart Is Currently Empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Trends حسن is an affiliate marketplace with no pre-populated demo products. Affiliate items redirect to partner merchants, while direct catalog items added in the future will appear here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c]"
            >
              <span>Explore Categories</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FCA311]" />
            </Link>
            <Link
              href="/payment-information"
              className="rounded-md border border-slate-200 px-5 py-2.5 text-xs font-semibold text-[#14213D] hover:bg-[#F7F8FA]"
            >
              View Payment Information
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
