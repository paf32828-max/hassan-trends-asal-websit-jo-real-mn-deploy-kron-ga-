import type { Metadata } from 'next';
import Link from 'next/link';
import { CreditCard, ShieldAlert, Truck, Wallet } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getPublicPaymentMethods } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Checkout Architecture',
  description: 'Structured checkout workflow and active backend payment channels for Trends حسن.',
  alternates: { canonical: '/checkout' },
};

export default async function CheckoutArchitecturePage() {
  const paymentMethods = await getPublicPaymentMethods();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
            Storefront Infrastructure
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
            Checkout Architecture
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl">
            Prepared order verification, shipping address schema, and server-governed payment channels for future direct storefront listings.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#14213D]" />
          <div className="text-sm text-[#14213D]">
            <p className="font-semibold">Configuration Notice</p>
            <p className="mt-1 text-slate-700 leading-relaxed">
              Automated card payment gateways and courier dispatch webhooks are not yet connected. External affiliate items complete checkout directly on the partner merchant&apos;s website.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Step 1: Shipping Schema */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Truck className="h-4 w-4 text-[#14213D]" />
                <h2 className="font-sans text-base font-semibold text-[#14213D]">
                  1. Delivery Details Schema
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="rounded-md border border-slate-200 bg-[#F7F8FA] p-3">
                  <span className="font-semibold text-[#14213D] block">Recipient Name</span>
                  <span>Validated string (2–80 chars)</span>
                </div>
                <div className="rounded-md border border-slate-200 bg-[#F7F8FA] p-3">
                  <span className="font-semibold text-[#14213D] block">Phone & Email</span>
                  <span>Order confirmation & tracking</span>
                </div>
                <div className="rounded-md border border-slate-200 bg-[#F7F8FA] p-3">
                  <span className="font-semibold text-[#14213D] block">Street & City</span>
                  <span>Regional courier routing fields</span>
                </div>
                <div className="rounded-md border border-slate-200 bg-[#F7F8FA] p-3">
                  <span className="font-semibold text-[#14213D] block">Postal Code</span>
                  <span>Validated dispatch zone</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <CreditCard className="h-4 w-4 text-[#14213D]" />
                <h2 className="font-sans text-base font-semibold text-[#14213D]">
                  2. Active Server-Controlled Payment Channels
                </h2>
              </div>

              {paymentMethods.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No direct payment accounts are currently enabled/visible by store administrators.
                </p>
              ) : (
                <div className="space-y-3">
                  {paymentMethods.map((pm) => (
                    <div
                      key={pm.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#F7F8FA] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Wallet className="h-4 w-4 text-[#14213D]" />
                        <div>
                          <p className="text-sm font-semibold text-[#14213D]">{pm.label}</p>
                          <p className="text-xs text-slate-500">{pm.accountTitle}</p>
                        </div>
                      </div>
                      <Link
                        href="/payment-information"
                        className="text-xs font-semibold text-[#14213D] underline underline-offset-4"
                      >
                        View Transfer Details
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#14213D]">
                Order Readiness
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                No direct products are in your cart. Once products are published or merchant checkout APIs are connected, live totals and order submission will activate here.
              </p>
              <div className="border-t border-slate-100 pt-4 flex flex-col gap-2.5">
                <Link
                  href="/categories"
                  className="inline-flex justify-center rounded-md bg-[#14213D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c]"
                >
                  Browse Categories
                </Link>
                <Link
                  href="/payment-information"
                  className="inline-flex justify-center rounded-md border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#14213D] hover:bg-[#F7F8FA]"
                >
                  Payment Information Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
