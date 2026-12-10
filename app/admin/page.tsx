import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { getSessionFromServer } from '@/lib/auth';
import {
  getAdminPaymentMethods,
  getBanners,
  getCategories,
  getProducts,
  getSiteSettings,
  getStaticPages,
} from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getSessionFromServer();
  if (!session || session.role !== 'admin') {
    redirect('/admin/login');
  }

  const [categories, paymentMethods, banners, settings, staticPages, products] = await Promise.all([
    getCategories({ includeHidden: true }),
    getAdminPaymentMethods(),
    getBanners(),
    getSiteSettings(),
    getStaticPages(),
    getProducts({ includeUnpublished: true }),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialCategories={categories}
      initialPaymentMethods={paymentMethods}
      initialBanners={banners}
      initialSettings={settings}
      initialStaticPages={staticPages}
      initialProducts={products}
    />
  );
}
