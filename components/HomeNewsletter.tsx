'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function HomeNewsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'Could not process subscription.');
        return;
      }
      setStatus('success');
      setMessage(data.message || 'Subscribed to Trends حسن.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 sm:px-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Marketplace Dispatch
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#14213D]">
              Stay informed as curated collections launch.
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-lg">
              Receive concise notifications when verified affiliate listings and new subcategories are published across Trends حسن. No spam or automated noise.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="h-11 flex-1 rounded-md border border-slate-300 bg-[#F7F8FA] px-4 text-sm text-[#222222] placeholder:text-slate-400 focus:border-[#14213D] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#14213D] px-6 text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <span>{status === 'loading' ? 'Joining...' : 'Subscribe'}</span>
                <ArrowRight className="h-4 w-4 text-[#FCA311]" />
              </button>
            </form>
            {message && (
              <div
                className={`mt-3 flex items-center gap-2 text-xs font-medium ${
                  status === 'error' ? 'text-rose-600' : 'text-[#14213D]'
                }`}
              >
                {status === 'success' && <CheckCircle2 className="h-4 w-4 text-[#FCA311]" />}
                <span>{message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
