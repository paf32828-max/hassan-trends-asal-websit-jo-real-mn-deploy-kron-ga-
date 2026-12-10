'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || 'Unable to sign in.');
        setLoading(false);
        return;
      }
      router.push(data.user?.role === 'admin' ? '/admin' : '/account');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F7F8FA] px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <Link href="/">
            <BrandLogo variant="light" />
          </Link>
          <Lock className="h-4 w-4 text-slate-400" />
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold text-[#14213D]">
          Customer Sign In
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Access your saved profile, wishlist, and order architecture.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#14213D]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#14213D]">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs font-medium text-[#14213D] hover:text-[#FCA311]">
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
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
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#14213D] text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="h-4 w-4 text-[#FCA311]" />
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 flex items-center justify-between text-xs text-slate-600">
          <span>
            New to Trends حسن?{' '}
            <Link href="/register" className="font-semibold text-[#14213D] hover:text-[#FCA311]">
              Create account
            </Link>
          </span>
          <Link href="/" className="hover:text-[#14213D]">
            Return to store
          </Link>
        </div>
      </div>
    </div>
  );
}
