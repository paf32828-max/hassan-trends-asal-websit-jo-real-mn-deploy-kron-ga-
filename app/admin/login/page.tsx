'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [statusLoading, setStatusLoading] = useState(true);
  const [initialized, setInitialized] = useState(true);

  const [name, setName] = useState('Store Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/admin/status');
        const data = (await res.json()) as {
          initialized?: boolean;
          authenticated?: boolean;
        };
        if (!active) return;
        if (data.authenticated) {
          router.replace('/admin');
          return;
        }
        setInitialized(Boolean(data.initialized));
      } catch {
        // Fallback to login mode
      } finally {
        if (active) setStatusLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const endpoint = initialized ? '/api/auth/admin/login' : '/api/auth/admin/setup';
    const payload = initialized ? { email, password } : { name, email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setSubmitting(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F7F8FA] px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <Link href="/">
            <BrandLogo variant="light" />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14213D]">
            <ShieldCheck className="h-4 w-4 text-[#FCA311]" />
            <span>Admin Portal</span>
          </span>
        </div>

        {statusLoading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Checking administrator configuration...
          </div>
        ) : (
          <>
            <h1 className="mt-6 font-display text-2xl font-semibold text-[#14213D]">
              {initialized ? 'Administrator Sign In' : 'Claim Initial Admin Account'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {initialized
                ? 'Sign in with your administrator credentials to manage categories, payment visibility, banners, and SEO settings.'
                : 'No administrator password is configured yet. Create your initial administrator credentials below to lock and secure the dashboard.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!initialized && (
                <div>
                  <label htmlFor="admin-name" className="block text-xs font-semibold text-[#14213D]">
                    Administrator Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#14213D]">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@trendshasan.com"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#14213D]">
                  {initialized ? 'Password' : 'Create Admin Password (min 8 characters)'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={initialized ? 1 : 8}
                  autoComplete={initialized ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#14213D] text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4 text-[#FCA311]" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : initialized
                    ? 'Sign In to Dashboard'
                    : 'Claim Admin & Continue'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          <Link href="/" className="hover:text-[#14213D]">
            Return to Trends حسن Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
