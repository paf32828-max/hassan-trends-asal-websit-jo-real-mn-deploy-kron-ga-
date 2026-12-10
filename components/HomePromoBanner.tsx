import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomepageBannerRecord } from '@/lib/db/models';

export function HomePromoBanner({ banner }: { banner: HomepageBannerRecord }) {
  if (!banner || !banner.isActive) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#14213D] text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
              {banner.kicker}
            </p>
            <h2
              className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              {banner.title}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300 max-w-xl">
              {banner.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href={banner.ctaHref || '/categories'}
                className="inline-flex items-center gap-2 rounded-md bg-[#FCA311] px-5 py-2.5 text-sm font-semibold text-[#14213D] hover:bg-[#e59209] transition-colors whitespace-nowrap"
              >
                <span>{banner.ctaLabel || 'Explore Marketplace'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/payment-information"
                className="text-sm font-medium text-slate-200 hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                View Payment Information
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#1d2f56]">
            {banner.imageUrl && (
              <Image
                src={banner.imageUrl}
                alt={banner.title}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
