'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { CategoryTreeNode } from '@/lib/db/models';
import { CategoryIcon } from './CategoryIcon';

export function HomeCategoriesSection({
  featured,
  popular,
  recentlyAdded,
}: {
  featured: CategoryTreeNode[];
  popular: CategoryTreeNode[];
  recentlyAdded: CategoryTreeNode[];
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Section 1: Featured Categories with Editorial Photography */}
      {featured.length > 0 && (
        <section aria-labelledby="featured-categories-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
                Featured Departments
              </p>
              <h2
                id="featured-categories-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#14213D]"
              >
                Signature Shopping Collections
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14213D] hover:text-[#FCA311] whitespace-nowrap transition-colors"
            >
              <span>Explore all 24 departments</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((cat) => (
              <motion.div
                key={cat.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
              >
                <Link href={cat.href} className="relative aspect-[4/3] w-full overflow-hidden bg-[#14213D]/5">
                  {cat.imageUrl ? (
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#14213D]/5">
                      <CategoryIcon name={cat.iconName} className="h-10 w-10 text-[#14213D]/60" />
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      {cat.children.length} Subcategories
                    </p>
                    <Link href={cat.href}>
                      <h3 className="mt-1 font-sans text-base font-semibold text-[#14213D] group-hover:text-[#FCA311] transition-colors">
                        {cat.name}
                      </h3>
                    </Link>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>

                  {cat.children.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      {cat.children.slice(0, 3).map((sub, i) => (
                        <span key={sub.id} className="inline-flex items-center gap-2">
                          <Link href={sub.href} className="hover:text-[#14213D] hover:underline">
                            {sub.name}
                          </Link>
                          {i < Math.min(cat.children.length, 3) - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Popular Shopping Categories */}
      {popular.length > 0 && (
        <section aria-labelledby="popular-categories-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                High-Demand Directories
              </p>
              <h2
                id="popular-categories-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#14213D]"
              >
                Popular Shopping Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14213D] hover:text-[#FCA311] whitespace-nowrap transition-colors"
            >
              <span>View full index</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popular.map((cat) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-[#14213D]/30 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#14213D] group-hover:bg-[#14213D] group-hover:text-[#FCA311] transition-colors">
                  <CategoryIcon name={cat.iconName} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-sans text-sm font-semibold text-[#14213D] truncate group-hover:text-[#FCA311] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {cat.children.length} subcategories
                  </p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 group-hover:text-[#14213D] transition-colors" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: Recently Added Categories (Only rendered when categories exist) */}
      {recentlyAdded.length > 0 && (
        <section aria-labelledby="recent-categories-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Catalog Updates
              </p>
              <h2
                id="recent-categories-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#14213D]"
              >
                Recently Added Categories
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyAdded.map((cat) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 transition-colors hover:border-[#14213D]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CategoryIcon name={cat.iconName} className="h-5 w-5 text-[#14213D] shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-sans text-sm font-semibold text-[#222222] truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{cat.description}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#FCA311]" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
