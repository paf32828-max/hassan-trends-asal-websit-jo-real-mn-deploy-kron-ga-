'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Could not process request.' });
        return;
      }
      setStatus({ type: 'success', text: data.message || 'Password reset logged.' });
      setEmail('');
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F7F8FA] px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <Link href="/">
            <BrandLogo variant="light" />
          </Link>
          <KeyRound className="h-4 w-4 text-slate-400" />
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold text-[#14213D]">
          Reset Password
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your registered email address to request a password reset.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-semibold text-[#14213D]">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </div>

          {status.text && (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-xs font-medium ${
                status.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-amber-200 bg-amber-50 text-[#14213D]'
              }`}
            >
              {status.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA311]" />}
              <span>{status.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={status.type === 'loading'}
            className="h-10 w-full rounded-md bg-[#14213D] text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors cursor-pointer disabled:opacity-60"
          >
            {status.type === 'loading' ? 'Submitting...' : 'Request Password Reset'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 flex items-center justify-between text-xs text-slate-600">
          <Link href="/login" className="font-semibold text-[#14213D] hover:text-[#FCA311]">
            Back to Sign In
          </Link>
          <Link href="/" className="hover:text-[#14213D]">
            Return to store
          </Link>
        </div>
      </div>
    </div>
  );
}
