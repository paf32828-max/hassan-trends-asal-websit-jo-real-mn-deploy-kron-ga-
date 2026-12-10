import Link from 'next/link';
import { getSessionFromServer } from '@/lib/auth';
import { getCategoryTree, getSiteSettings } from '@/lib/db/repository';
import { BrandLogo } from './BrandLogo';
import { PageTransition } from './PageTransition';
import { StoreFooter } from './StoreFooter';
import { StoreHeader } from './StoreHeader';
import { WhatsAppButton } from './WhatsAppButton';

export async function StorefrontShell({
  children,
  bypassMaintenance = false,
}: {
  children: React.ReactNode;
  bypassMaintenance?: boolean;
}) {
  const [settings, categories, session] = await Promise.all([
    getSiteSettings(),
    getCategoryTree({ includeHidden: false }),
    getSessionFromServer(),
  ]);

  if (settings.maintenanceMode && !bypassMaintenance && session?.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FA] px-6 py-16 text-center">
        <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-10 shadow-sm">
          <div className="mb-6 flex justify-center">
            <BrandLogo logoText={settings.logoText} logoImageUrl={settings.logoImageUrl} variant="light" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#14213D]">
            Scheduled Maintenance
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {settings.maintenanceMessage}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-[#14213D] hover:bg-slate-50 transition-colors"
            >
              Contact Support
            </Link>
            <Link
              href="/admin/login"
              className="rounded-md bg-[#14213D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e325c] transition-colors"
            >
              Administrator Sign In
            </Link>
          </div>
        </div>
        <WhatsAppButton whatsappNumber={settings.whatsappNumber} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#222222]">
      <StoreHeader
        categories={categories}
        logoText={settings.logoText}
        logoImageUrl={settings.logoImageUrl}
        user={session ? { name: session.name, role: session.role } : null}
      />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <StoreFooter categories={categories} settings={settings} />
      <WhatsAppButton whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
