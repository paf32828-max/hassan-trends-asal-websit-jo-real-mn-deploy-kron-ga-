'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CategoryTreeNode, SiteSettingsRecord } from '@/lib/db/models';
import { BrandLogo } from './BrandLogo';
import {
  buildWhatsAppHref,
  DEFAULT_WHATSAPP_NUMBER,
  WhatsAppLogoIcon,
} from './WhatsAppButton';

export function StoreFooter({
  categories,
  settings,
}: {
  categories: CategoryTreeNode[];
  settings: SiteSettingsRecord;
}) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Could not subscribe.' });
        return;
      }
      setStatus({ type: 'success', text: data.message || 'Subscribed.' });
      setEmail('');
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  const featuredFooterCats = categories.slice(0, 8);

  return (
    <footer className="border-t border-slate-200 bg-[#14213D] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: About & Socials */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo logoText={settings.logoText} logoImageUrl={settings.logoImageUrl} variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
              {settings.tagline}. A disciplined international marketplace structured around twenty-four departments, transparent merchant referrals, and editorial clarity.
            </p>
            <div className="pt-1">
              <a
                href={buildWhatsAppHref(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp Customer Support ${settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER}`}
                className="inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white hover:border-[#25D366] hover:bg-white/10 transition-colors"
              >
                <WhatsAppLogoIcon size="sm" />
                <span>
                  <span className="block font-semibold text-white">WhatsApp Support</span>
                  <span className="font-mono-tabular text-slate-300">
                    {settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER}
                  </span>
                </span>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-slate-300">
              {settings.socialLinks.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-[#FCA311] transition-colors">
                  Facebook
                </a>
              )}
              {settings.socialLinks.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-[#FCA311] transition-colors">
                  Instagram
                </a>
              )}
              {settings.socialLinks.twitter && (
                <a href={settings.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-[#FCA311] transition-colors">
                  X (Twitter)
                </a>
              )}
              {settings.socialLinks.youtube && (
                <a href={settings.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-[#FCA311] transition-colors">
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links & Account */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/categories" className="hover:text-white transition-colors">All Categories</Link></li>
              <li><Link href="/search" className="hover:text-white transition-colors">Search Catalog</Link></li>
              <li><Link href="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link href="/account" className="hover:text-white transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Column 3: Shopping Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
              Departments
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              {featuredFooterCats.map((cat) => (
                <li key={cat.id}>
                  <Link href={cat.href} className="hover:text-white transition-colors line-clamp-1">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Support & Policies */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
              Support & Policies
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/order-tracking" className="hover:text-white transition-colors">Order Tracking</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link href="/return-refund-policy" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/affiliate-disclosure" className="hover:text-white transition-colors">Affiliate Disclosure</Link></li>
            </ul>
          </div>

          {/* Column 5: Newsletter */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
              Newsletter
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              Receive updates when new curated departments and verified affiliate listings launch.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Newsletter email address"
                className="h-9 w-full rounded-md border border-slate-600 bg-[#1c2d52] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#FCA311] focus:outline-none"
              />
              <button
                type="submit"
                disabled={status.type === 'loading'}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#FCA311] px-3 text-xs font-semibold text-[#14213D] hover:bg-[#e59209] transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>{status.type === 'loading' ? 'Subscribing...' : 'Subscribe'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
            {status.text && (
              <p className={`text-xs ${status.type === 'error' ? 'text-rose-300' : 'text-amber-200'}`}>
                {status.text}
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/checkout" className="hover:text-white transition-colors">Checkout Architecture</Link>
            <Link href="/admin/login" className="hover:text-white transition-colors">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
