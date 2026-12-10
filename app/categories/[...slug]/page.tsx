import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight, ExternalLink, FolderOpen, Layers } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getProducts, resolveCategoryByPath } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveCategoryByPath(slug, { includeHidden: false });
  if (!resolved) {
    return { title: 'Category Not Found' };
  }
  const { node } = resolved;
  const title = node.seoTitle || node.name;
  const description = node.seoDescription || node.description;

  return {
    title,
    description,
    alternates: { canonical: node.href },
    openGraph: {
      title: `${node.name} | Trends حسن`,
      description,
      url: node.href,
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const resolved = await resolveCategoryByPath(slug, { includeHidden: false });

  if (!resolved) {
    notFound();
  }

  const { node, breadcrumbs } = resolved;
  const products = await getProducts({ categoryId: node.id, includeUnpublished: false });
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Categories', item: `${baseUrl}/categories` },
      ...breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 3,
        name: crumb.name,
        item: `${baseUrl}${crumb.href}`,
      })),
    ],
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#14213D] transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <Link href="/categories" className="hover:text-[#14213D] transition-colors">
            Categories
          </Link>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <span key={crumb.id} className="inline-flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                {isLast ? (
                  <span className="font-semibold text-[#14213D]">{crumb.name}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-[#14213D] transition-colors">
                    {crumb.name}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        {/* Department Header */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className={`${node.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} p-8 sm:p-10 flex flex-col justify-between`}>
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#14213D] text-[#FCA311]">
                    <CategoryIcon name={node.iconName} className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {node.parentId ? 'Subcategory Directory' : 'Main Department'} ·{' '}
                    {node.children.length} nested categories
                  </span>
                </div>

                <h1 className="mt-5 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
                  {node.name}
                </h1>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-2xl">
                  {node.description}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
                <Link
                  href={breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 2].href : '/categories'}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#14213D] hover:text-[#FCA311]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>
                    Back to {breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 2].name : 'All Categories'}
                  </span>
                </Link>
              </div>
            </div>

            {node.imageUrl && (
              <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-slate-100">
                <Image
                  src={node.imageUrl}
                  alt={node.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </section>

        {/* Subcategories Grid (supports unlimited nested subcategories) */}
        {node.children.length > 0 && (
          <section aria-labelledby="subcategories-heading">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 id="subcategories-heading" className="font-display text-2xl font-semibold text-[#14213D]">
                Subcategories in {node.name}
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">{node.children.length} items</span>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {node.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={sub.href}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[#14213D] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F7F8FA] text-[#14213D] group-hover:bg-[#14213D] group-hover:text-[#FCA311] transition-colors">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans text-sm font-semibold text-[#222222] truncate group-hover:text-[#14213D]">
                        {sub.name}
                      </h3>
                      {sub.children.length > 0 && (
                        <p className="text-xs text-slate-500 tabular-nums">
                          {sub.children.length} nested
                        </p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-[#FCA311]" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Affiliate Listings Section (Clean Empty State when 0 products exist) */}
        <section aria-labelledby="listings-heading">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 id="listings-heading" className="font-display text-2xl font-semibold text-[#14213D]">
              Curated Listings
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">{products.length} products</span>
          </div>

          {products.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 sm:p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F8FA] text-[#14213D]">
                <FolderOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[#14213D]">
                No affiliate products added in {node.name} yet
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
                Trends حسن only displays manually curated and verified affiliate listings. Products added to this category from the admin dashboard will appear here with direct merchant links.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/categories"
                  className="rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c] transition-colors"
                >
                  Browse Other Categories
                </Link>
                <Link
                  href="/affiliate-disclosure"
                  className="rounded-md border border-slate-200 px-5 py-2.5 text-xs font-semibold text-[#14213D] hover:bg-[#F7F8FA] transition-colors"
                >
                  Affiliate Architecture Info
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#F7F8FA]">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No product image
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-slate-500">
                        {product.affiliatePlatform} ·{' '}
                        {product.availability === 'in_stock'
                          ? 'In Stock'
                          : product.availability === 'out_of_stock'
                          ? 'Out of Stock'
                          : 'Verify at Merchant'}
                      </p>
                      <h3 className="mt-1 font-sans text-base font-semibold text-[#14213D]">
                        {product.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div className="font-mono-tabular">
                        <span className="text-base font-semibold text-[#14213D]">
                          {product.currency} {product.affiliatePrice}
                        </span>
                        {product.originalPrice > product.affiliatePrice && (
                          <span className="ml-2 text-xs text-slate-400 line-through">
                            {product.currency} {product.originalPrice}
                          </span>
                        )}
                      </div>
                      <a
                        href={product.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#14213D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e325c] transition-colors whitespace-nowrap"
                      >
                        <span>Visit Merchant</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#FCA311]" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </StorefrontShell>
  );
}
