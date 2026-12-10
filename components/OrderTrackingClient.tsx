'use client';

import { useState } from 'react';
import { PackageSearch, Search } from 'lucide-react';

export function OrderTrackingClient() {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<{ type: 'idle' | 'loading' | 'info' | 'found'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult({ type: 'loading', text: '' });
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = (await res.json()) as {
        found?: boolean;
        message?: string;
        error?: string;
        order?: { orderNumber: string; status: string };
      };
      if (data.found && data.order) {
        setResult({
          type: 'found',
          text: `Order ${data.order.orderNumber} status: ${data.order.status}`,
        });
      } else {
        setResult({
          type: 'info',
          text: data.message || data.error || 'No matching order record found.',
        });
      }
    } catch {
      setResult({ type: 'info', text: 'Could not query order tracking service.' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
          Fulfillment Status
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
          Order Tracking Architecture
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600">
          Look up direct storefront orders by Reference ID and email address. Affiliate orders placed on external partner websites are tracked via the partner merchant.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="track-id" className="block text-xs font-semibold text-[#14213D]">
              Order Reference ID
            </label>
            <input
              id="track-id"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g., TH-1001"
              className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="track-email" className="block text-xs font-semibold text-[#14213D]">
              Billing Email Address
            </label>
            <input
              id="track-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={result.type === 'loading'}
          className="inline-flex items-center gap-2 rounded-md bg-[#14213D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e325c] cursor-pointer disabled:opacity-60"
        >
          <Search className="h-4 w-4 text-[#FCA311]" />
          <span>{result.type === 'loading' ? 'Checking...' : 'Check Order Status'}</span>
        </button>

        {result.text && (
          <div className="rounded-lg border border-slate-200 bg-[#F7F8FA] p-4 flex items-start gap-3 text-sm text-[#14213D]">
            <PackageSearch className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA311]" />
            <span>{result.text}</span>
          </div>
        )}
      </form>
    </div>
  );
}
