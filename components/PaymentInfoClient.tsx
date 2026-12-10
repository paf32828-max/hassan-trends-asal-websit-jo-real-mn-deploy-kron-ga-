'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Info, ShieldCheck, Wallet } from 'lucide-react';
import type { PublicPaymentMethod } from '@/lib/db/models';

export function PaymentInfoClient({
  paymentMethods,
}: {
  paymentMethods: PublicPaymentMethod[];
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, numberText: string) => {
    try {
      await navigator.clipboard.writeText(numberText);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
          Verified Transfer Channels
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
          Payment Information
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-2xl">
          Review active payment methods approved by Trends حسن. Account visibility is managed strictly on our server—only currently enabled and visible channels appear below.
        </p>
      </div>

      {paymentMethods.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F8FA] text-[#14213D]">
            <Wallet className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-[#14213D]">
            No Direct Payment Accounts Are Currently Publicly Displayed
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Store administrators have temporarily hidden direct transfer accounts, or purchases are fulfilled via external affiliate merchant checkouts.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/contact"
              className="rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c]"
            >
              Contact Support
            </Link>
            <Link
              href="/categories"
              className="rounded-md border border-slate-200 px-5 py-2.5 text-xs font-semibold text-[#14213D] hover:bg-[#F7F8FA]"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {paymentMethods.map((method) => {
            const isCopied = copiedId === method.id;
            return (
              <section
                key={method.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14213D] text-[#FCA311]">
                        <Wallet className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-xl font-semibold text-[#14213D]">
                          {method.label}
                        </h2>
                        <p className="text-xs text-slate-500">{method.accountTitle}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#14213D]">Active</span>
                  </div>

                  <div className="mt-5 rounded-lg border border-slate-200 bg-[#F7F8FA] p-4">
                    <p className="text-xs text-slate-500">Account Number</p>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <span className="font-mono-tabular text-lg font-semibold text-[#14213D] tracking-tight">
                        {method.accountNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(method.id, method.accountNumber)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#14213D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e325c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#FCA311]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Number</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <p className="text-xs font-semibold text-[#14213D]">Payment Instructions</p>
                    <p className="text-sm leading-relaxed text-slate-600">{method.instructions}</p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Honest Gateway & Affiliate Architecture Notice */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#14213D]" />
          <div>
            <h3 className="font-sans text-base font-semibold text-[#14213D]">
              Payment & Affiliate Architecture Notice
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Trends حسن does not simulate automated credit card gateways when none are connected. Automated gateway APIs (such as Stripe or local merchant checkout webhooks) require explicit merchant credentials before live card processing. For affiliate products added in the future, payments are completed securely on the destination partner merchant&apos;s website.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA311]" />
          <span>
            Always verify the exact account title and retain your transaction reference ID before sharing payment confirmation with support.
          </span>
        </div>
      </div>
    </div>
  );
}
