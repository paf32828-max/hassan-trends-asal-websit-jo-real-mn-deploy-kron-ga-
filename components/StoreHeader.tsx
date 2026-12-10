'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import type { CategoryTreeNode } from '@/lib/db/models';
import { BrandLogo } from './BrandLogo';
import { CategoryIcon } from './CategoryIcon';

interface SearchResultItem {
  id: string;
  name: string;
  slug: string;
  href: string;
  parentName: string | null;
  iconName: string;
  subCount: number;
}

export function StoreHeader({
  categories,
  logoText,
  logoImageUrl,
  user,
}: {
  categories: CategoryTreeNode[];
  logoText: string;
  logoImageUrl: string;
  user: { name: string; role: 'customer' | 'admin' } | null;
}) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeParentId, setActiveParentId] = useState<string>(categories[0]?.id ?? '');
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResultItem[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const megaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setMegaOpen(false);
        setMobileOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (megaTimerRef.current) {
        clearTimeout(megaTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/categories?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { results?: SearchResultItem[] };
        setSuggestions(data.results ?? []);
      } catch {
        // Abort or transient error
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/categories');
    }
  };

  const activeCategory = categories.find((c) => c.id === activeParentId) ?? categories[0];

  const openMega = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    setMegaOpen(true);
  };

  const closeMegaDelayed = () => {
    megaTimerRef.current = setTimeout(() => setMegaOpen(false), 140);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-shadow duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80'
            : 'bg-white border-b border-slate-200'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FCA311]"
            aria-label="Trends حسن Home"
          >
            <BrandLogo logoText={logoText} logoImageUrl={logoImageUrl} variant="light" />
          </Link>

          {/* Zone 2: Navigation & Search */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-6 min-w-0">
            <nav aria-label="Primary Navigation" className="flex items-center gap-5 shrink-0">
              <div
                className="relative"
                onMouseEnter={openMega}
                onMouseLeave={closeMegaDelayed}
              >
                <button
                  type="button"
                  onClick={() => setMegaOpen((prev) => !prev)}
                  aria-expanded={megaOpen}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#222222] hover:text-[#14213D] py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              <Link
                href="/contact"
                className="text-sm font-medium text-[#222222]/80 hover:text-[#14213D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
              >
                Contact
              </Link>
              <Link
                href="/order-tracking"
                className="text-sm font-medium text-[#222222]/80 hover:text-[#14213D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
              >
                Track Order
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium text-[#222222]/80 hover:text-[#14213D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
              >
                About
              </Link>
            </nav>

            {/* Live Search Bar */}
            <div ref={searchContainerRef} className="relative w-full max-w-sm">
              <form onSubmit={handleSearchSubmit} role="search" className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    if (!next.trim()) {
                      setSuggestions([]);
                    }
                    setSearchFocused(true);
                  }}
                  placeholder="Search 24 categories..."
                  aria-label="Search categories and marketplace"
                  className="h-9 w-full rounded-md border border-slate-200 bg-[#F7F8FA] pl-9 pr-3 text-sm text-[#222222] placeholder:text-slate-400 focus:border-[#14213D] focus:bg-white focus:outline-none transition-colors"
                />
              </form>

              <AnimatePresence>
                {searchFocused && searchQuery.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg"
                  >
                    {suggestions.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-slate-500">
                        No categories matching &ldquo;{searchQuery.trim()}&rdquo;. Press Enter to search all results.
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {suggestions.slice(0, 8).map((item) => (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={() => setSearchFocused(false)}
                              className="flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-[#F7F8FA] transition-colors"
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <CategoryIcon name={item.iconName} className="h-4 w-4 text-[#14213D] shrink-0" />
                                <span className="truncate font-medium text-[#222222]">{item.name}</span>
                              </span>
                              <span className="ml-2 text-xs text-slate-500 whitespace-nowrap shrink-0">
                                {item.parentName ? item.parentName : `${item.subCount} sub`}
                              </span>
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                            onClick={() => setSearchFocused(false)}
                            className="block px-3.5 py-2.5 text-xs font-semibold text-[#14213D] bg-[#F7F8FA] hover:bg-slate-100"
                          >
                            View all search results for &ldquo;{searchQuery.trim()}&rdquo; →
                          </Link>
                        </li>
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Zone 3: Primary Account / Wishlist / Cart Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-[#222222] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="inline-flex h-10 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[#222222] hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <Heart className="h-4 w-4 text-[#14213D]" />
              <span className="hidden xl:inline">Wishlist</span>
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className="inline-flex h-10 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[#222222] hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-[#14213D]" />
              <span className="hidden xl:inline">Cart</span>
            </Link>

            <Link
              href={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-md bg-[#14213D] px-3.5 text-xs font-semibold text-white hover:bg-[#1d2f56] whitespace-nowrap shrink-0 transition-colors"
            >
              <User className="h-3.5 w-3.5 text-[#FCA311]" />
              <span>{user ? (user.role === 'admin' ? 'Admin' : 'Account') : 'Sign In'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-[#14213D] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile inline search bar */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="lg:hidden border-t border-slate-200 bg-white px-4 py-2.5"
            >
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    if (!next.trim()) {
                      setSuggestions([]);
                    }
                  }}
                  placeholder="Search 24 categories & subcategories..."
                  className="h-10 flex-1 rounded-md border border-slate-200 bg-[#F7F8FA] px-3 text-sm text-[#222222] focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 rounded-md bg-[#14213D] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Categories Mega Dropdown */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={openMega}
              onMouseLeave={closeMegaDelayed}
              className="hidden lg:block absolute left-0 right-0 top-16 z-50 border-b border-slate-200 bg-white shadow-xl"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 px-8 py-6 gap-6">
                {/* Left column: 24 main categories */}
                <div className="col-span-4 max-h-[420px] overflow-y-auto border-r border-slate-100 pr-4">
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="text-xs font-semibold text-slate-500">All Departments ({categories.length})</span>
                    <Link
                      href="/categories"
                      onClick={() => setMegaOpen(false)}
                      className="text-xs font-semibold text-[#14213D] hover:text-[#FCA311]"
                    >
                      View all →
                    </Link>
                  </div>
                  <ul className="space-y-0.5">
                    {categories.map((cat) => {
                      const isActive = activeCategory?.id === cat.id;
                      return (
                        <li key={cat.id}>
                          <Link
                            href={cat.href}
                            onMouseEnter={() => setActiveParentId(cat.id)}
                            onClick={() => setMegaOpen(false)}
                            className={`flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors ${
                              isActive
                                ? 'bg-[#14213D] text-white font-medium'
                                : 'text-[#222222] hover:bg-[#F7F8FA]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <CategoryIcon
                                name={cat.iconName}
                                className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FCA311]' : 'text-slate-500'}`}
                              />
                              <span className="truncate">{cat.name}</span>
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Right column: Active category subcategories */}
                <div className="col-span-8 flex flex-col justify-between">
                  {activeCategory && (
                    <div>
                      <div className="mb-4 flex items-baseline justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="font-display text-xl font-semibold text-[#14213D]">
                            {activeCategory.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">{activeCategory.description}</p>
                        </div>
                        <Link
                          href={activeCategory.href}
                          onClick={() => setMegaOpen(false)}
                          className="rounded-md border border-[#14213D] px-3 py-1.5 text-xs font-semibold text-[#14213D] hover:bg-[#14213D] hover:text-white whitespace-nowrap shrink-0 transition-colors"
                        >
                          Browse Department
                        </Link>
                      </div>

                      <div className="grid grid-cols-3 gap-x-4 gap-y-2 max-h-[300px] overflow-y-auto">
                        {activeCategory.children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={sub.href}
                            onClick={() => setMegaOpen(false)}
                            className="rounded px-2 py-1.5 text-sm text-[#222222]/85 hover:bg-[#F7F8FA] hover:text-[#14213D] truncate transition-colors"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#14213D]/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 flex w-full max-w-sm flex-col bg-white shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
                <BrandLogo logoText={logoText} logoImageUrl={logoImageUrl} variant="light" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-md bg-[#14213D] py-2.5 text-xs font-semibold text-white"
                  >
                    <User className="h-4 w-4 text-[#FCA311]" />
                    <span>{user ? (user.role === 'admin' ? 'Admin Panel' : 'My Account') : 'Sign In'}</span>
                  </Link>
                  <Link
                    href="/categories"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center rounded-md border border-slate-200 py-2.5 text-xs font-semibold text-[#14213D]"
                  >
                    All Categories
                  </Link>
                </div>

                <div className="space-y-1 border-t border-slate-100 pt-4">
                  <p className="px-2 pb-1 text-xs font-semibold text-slate-500">Departments</p>
                  {categories.map((cat) => {
                    const isExpanded = expandedMobileCatId === cat.id;
                    return (
                      <div key={cat.id} className="rounded-md">
                        <div className="flex items-center justify-between">
                          <Link
                            href={cat.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex flex-1 items-center gap-2.5 px-2 py-2.5 text-sm font-medium text-[#222222]"
                          >
                            <CategoryIcon name={cat.iconName} className="h-4 w-4 text-[#14213D]" />
                            <span>{cat.name}</span>
                          </Link>
                          {cat.children.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setExpandedMobileCatId(isExpanded ? null : cat.id)}
                              aria-label={`Toggle ${cat.name} subcategories`}
                              className="inline-flex h-10 w-10 items-center justify-center text-slate-400"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              />
                            </button>
                          )}
                        </div>
                        {isExpanded && cat.children.length > 0 && (
                          <div className="ml-8 space-y-1 border-l border-slate-200 pl-3 pb-2">
                            {cat.children.map((sub) => (
                              <Link
                                key={sub.id}
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className="block py-1.5 text-xs text-slate-600 hover:text-[#14213D]"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1 border-t border-slate-100 pt-4 text-sm">
                  <Link href="/order-tracking" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-slate-700">
                    Track Order
                  </Link>
                  <Link href="/about" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-slate-700">
                    About Us
                  </Link>
                  <Link href="/contact" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-slate-700">
                    Contact Us
                  </Link>
                  <Link href="/faq" onClick={() => setMobileOpen(false)} className="block px-2 py-2 text-slate-700">
                    FAQ
                  </Link>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
