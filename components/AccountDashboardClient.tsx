'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, LogOut, MapPin, Package, ShoppingBag, User } from 'lucide-react';
import type { SavedAddressRecord } from '@/lib/db/models';

export function AccountDashboardClient({
  user,
}: {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'customer' | 'admin';
    savedAddresses: SavedAddressRecord[];
    wishlistCount: number;
    cartCount: number;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        setNotice('Profile name updated.');
        router.refresh();
      } else {
        setNotice('Could not update profile.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
            Customer Account
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14213D]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="rounded-md bg-[#FCA311] px-4 py-2 text-xs font-semibold text-[#14213D] hover:bg-[#e59209]"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#14213D] hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/wishlist"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#14213D] transition-colors"
        >
          <Heart className="h-5 w-5 text-[#FCA311]" />
          <h2 className="mt-3 font-sans text-base font-semibold text-[#14213D]">Wishlist</h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{user.wishlistCount} saved items</p>
        </Link>
        <Link
          href="/cart"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#14213D] transition-colors"
        >
          <ShoppingBag className="h-5 w-5 text-[#FCA311]" />
          <h2 className="mt-3 font-sans text-base font-semibold text-[#14213D]">Shopping Cart</h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{user.cartCount} active items</p>
        </Link>
        <Link
          href="/order-tracking"
          className="rounded-xl border border-slate-200 bg-white p-6 hover:border-[#14213D] transition-colors"
        >
          <Package className="h-5 w-5 text-[#FCA311]" />
          <h2 className="mt-3 font-sans text-base font-semibold text-[#14213D]">Order Tracking</h2>
          <p className="mt-1 text-xs text-slate-500">Check direct order status</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSaveName} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-4 w-4 text-[#14213D]" />
            <h2 className="font-sans text-base font-semibold text-[#14213D]">Profile Settings</h2>
          </div>
          <div>
            <label htmlFor="acc-name" className="block text-xs font-semibold text-[#14213D]">
              Display Name
            </label>
            <input
              id="acc-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
            />
          </div>
          {notice && <p className="text-xs font-medium text-[#14213D]">{notice}</p>}
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#14213D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-4 w-4 text-[#14213D]" />
            <h2 className="font-sans text-base font-semibold text-[#14213D]">Saved Addresses</h2>
          </div>
          {user.savedAddresses.length === 0 ? (
            <p className="text-sm text-slate-600">
              No saved delivery addresses yet. Addresses added during future checkout sessions will appear here.
            </p>
          ) : (
            <ul className="space-y-2 text-sm text-slate-700">
              {user.savedAddresses.map((addr) => (
                <li key={addr.id} className="rounded-md border border-slate-100 p-3">
                  <p className="font-semibold">{addr.label}</p>
                  <p className="text-xs text-slate-500">
                    {addr.street}, {addr.city} {addr.postalCode}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
