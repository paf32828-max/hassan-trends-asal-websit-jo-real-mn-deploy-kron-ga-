import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { getSiteSettings } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export default async function MaintenancePage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FA] px-6 py-16 text-center">
      <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="mb-6 flex justify-center">
          <BrandLogo logoText={settings.logoText} logoImageUrl={settings.logoImageUrl} variant="light" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#14213D]">
          Scheduled Maintenance
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          {settings.maintenanceMessage}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-[#14213D] hover:bg-slate-50"
          >
            Check Store Status
          </Link>
          <Link
            href="/admin/login"
            className="rounded-md bg-[#14213D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e325c]"
          >
            Administrator Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
