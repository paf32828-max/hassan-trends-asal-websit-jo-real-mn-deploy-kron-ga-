import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getProducts, searchCategories } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search: ${q}` : 'Search Marketplace',
    description: 'Search across 24 departments, subcategories, and curated listings on Trends حسن.',
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  const query = q.trim();

  const [categoryMatches, productMatches] = await Promise.all([
    query ? searchCategories(query) : searchCategories(''),
    query ? getProducts({ query, includeUnpublished: false }) : Promise.resolve([]),
  ]);

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="border-b border-slate-200 pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
            Marketplace Search
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
            {query ? `Search Results for "${query}"` : 'Search Trends حسن'}
          </h1>

          <form action="/search" method="GET" className="mt-6 flex max-w-xl gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search departments, subcategories, or listings..."
                className="h-11 w-full rounded-md border border-slate-300 bg-white pl-10 pr-4 text-sm text-[#222222] focus:border-[#14213D] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-md bg-[#14213D] px-6 text-sm font-semibold text-white hover:bg-[#1e325c] whitespace-nowrap cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {/* Category Matches */}
        <section>
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="font-display text-xl font-semibold text-[#14213D]">
              Matching Categories & Subcategories
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {categoryMatches.length} matches
            </span>
          </div>

          {categoryMatches.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                No categories matched &ldquo;{query}&rdquo;.
              </p>
              <Link
                href="/categories"
                className="mt-4 inline-block text-xs font-semibold text-[#14213D] underline"
              >
                Browse all 24 categories
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryMatches.slice(0, 48).map(({ category, parentName }) => (
                <Link
                  key={category.id}
                  href={category.href}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[#14213D] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#14213D] group-hover:bg-[#14213D] group-hover:text-[#FCA311] transition-colors">
                      <CategoryIcon name={category.iconName} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans text-sm font-semibold text-[#222222] truncate">
                        {category.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {parentName ? `In ${parentName}` : `${category.children.length} subcategories`}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-[#FCA311]" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Product Matches */}
        {query && (
          <section>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-display text-xl font-semibold text-[#14213D]">
                Affiliate Listings
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {productMatches.length} listings
              </span>
            </div>
            {productMatches.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
                No manually curated affiliate products matched &ldquo;{query}&rdquo; yet.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {productMatches.map((prod) => (
                  <div key={prod.id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs text-slate-500">{prod.affiliatePlatform}</p>
                    <h3 className="mt-1 font-sans text-base font-semibold text-[#14213D]">{prod.title}</h3>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{prod.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-mono-tabular text-sm font-semibold text-[#14213D]">
                        {prod.currency} {prod.affiliatePrice}
                      </span>
                      <a
                        href={prod.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="rounded-md bg-[#14213D] px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        Visit Merchant
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </StorefrontShell>
  );
}
