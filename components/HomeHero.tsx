'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export function HomeHero({
  categoryCount,
  subcategoryCount,
}: {
  categoryCount: number;
  subcategoryCount: number;
}) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#14213D]/70">
                Global Affiliate Marketplace · {categoryCount} Departments · {subcategoryCount} Subcategories
              </p>
              <h1
                className="mt-4 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#14213D] leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Curated Global Shopping, Organized With Precision.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600 max-w-xl">
                Trends حسن brings twenty-four international retail departments together in a quiet, structured marketplace—designed for effortless category discovery and transparent affiliate curation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-md bg-[#14213D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse All Categories</span>
                  <ArrowRight className="h-4 w-4 text-[#FCA311]" />
                </Link>
                <Link
                  href="/search"
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#14213D] hover:bg-[#F7F8FA] transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="h-4 w-4 text-slate-500" />
                  <span>Search Directory</span>
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-100 pt-6">
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#14213D]">{categoryCount}</p>
                <p className="mt-0.5 text-xs text-slate-500">Main Departments</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#14213D]">{subcategoryCount}</p>
                <p className="mt-0.5 text-xs text-slate-500">Curated Subcategories</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-semibold text-[#14213D]">100%</p>
                <p className="mt-0.5 text-xs text-slate-500">Verified Listings Only</p>
              </div>
            </div>
          </div>

          {/* Right Editorial Photography */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] lg:min-h-full overflow-hidden rounded-xl bg-[#14213D]"
          >
            <Image
              src="/images/hero-marketplace.jpg"
              alt="Curated global lifestyle objects on architectural travertine stone"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14213D]/80 via-[#14213D]/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs font-medium text-[#FCA311]">Editorial Department Index</p>
                <p className="mt-1 text-sm font-medium text-white/95">
                  Manual affiliate curation without automated clutter or placeholder listings.
                </p>
              </div>
              <Link
                href="/affiliate-disclosure"
                className="inline-flex items-center gap-1.5 rounded-md bg-white/15 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 whitespace-nowrap shrink-0 transition-colors"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>How It Works</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
