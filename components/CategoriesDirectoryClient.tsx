'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react';
import type { CategoryTreeNode } from '@/lib/db/models';
import { CategoryIcon } from './CategoryIcon';

export function CategoriesDirectoryClient({
  categories,
}: {
  categories: CategoryTreeNode[];
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;

    function filterNodes(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
      const matched: CategoryTreeNode[] = [];
      for (const node of nodes) {
        const selfMatches =
          node.name.toLowerCase().includes(q) ||
          node.description.toLowerCase().includes(q);
        if (selfMatches) {
          matched.push(node);
          continue;
        }
        const matchedChildren = filterNodes(node.children);
        if (matchedChildren.length > 0) {
          matched.push({ ...node, children: matchedChildren });
        }
      }
      return matched;
    }

    return filterNodes(categories);
  }, [categories, query]);

  const totalSubcategories = useMemo(() => {
    function countDescendants(nodes: CategoryTreeNode[]): number {
      let count = 0;
      for (const node of nodes) {
        count += node.children.length + countDescendants(node.children);
      }
      return count;
    }
    return countDescendants(categories);
  }, [categories]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
            Complete Global Directory
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
            All Shopping Categories
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Browse {categories.length} departments and {totalSubcategories} specialized subcategories across Trends حسن.
          </p>
        </div>

        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter categories or subcategories (e.g., Drones, Modest Fashion)..."
            aria-label="Filter categories"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-[#222222] placeholder:text-slate-400 focus:border-[#14213D] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear category filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#14213D]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-display text-xl font-semibold text-[#14213D]">
            No categories matched &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your filter or browsing all {categories.length} main departments.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-5 rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((cat) => (
            <article
              key={cat.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex items-start gap-4 border-b border-slate-100 p-6">
                {cat.imageUrl ? (
                  <Link
                    href={cat.href}
                    className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100"
                  >
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="80px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </Link>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#14213D]">
                    <CategoryIcon name={cat.iconName} className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <Link href={cat.href}>
                      <h2 className="font-display text-xl font-semibold text-[#14213D] hover:text-[#FCA311] transition-colors">
                        {cat.name}
                      </h2>
                    </Link>
                    <Link
                      href={cat.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14213D] hover:text-[#FCA311] whitespace-nowrap shrink-0"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {cat.description}
                  </p>
                  <p className="mt-2 text-xs text-slate-400 tabular-nums">
                    {cat.children.length} subcategories
                  </p>
                </div>
              </div>

              {cat.children.length > 0 && (
                <div className="p-6 pt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                    {cat.children.map((sub) => (
                      <Link
                        key={sub.id}
                        href={sub.href}
                        className="group flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-[#222222]/85 hover:bg-[#F7F8FA] hover:text-[#14213D] transition-colors"
                      >
                        <span className="truncate">{sub.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-[#FCA311]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
