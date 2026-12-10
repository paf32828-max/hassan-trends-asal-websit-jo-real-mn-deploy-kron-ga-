import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountDashboardClient } from '@/components/AccountDashboardClient';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getSessionFromServer } from '@/lib/auth';
import { findUserById } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Manage your Trends حسن customer profile, wishlist, and saved preferences.',
};

export default async function AccountPage() {
  const session = await getSessionFromServer();
  if (!session) {
    redirect('/login');
  }

  const dbUser = session.sub !== 'env-admin' ? await findUserById(session.sub) : null;
  if (session.sub !== 'env-admin' && !dbUser) {
    redirect('/login');
  }

  return (
    <StorefrontShell>
      <AccountDashboardClient
        user={{
          id: session.sub,
          name: dbUser?.name ?? session.name,
          email: dbUser?.email ?? session.email,
          role: session.role,
          savedAddresses: dbUser?.savedAddresses ?? [],
          wishlistCount: dbUser?.wishlistProductIds.length ?? 0,
          cartCount: dbUser?.cartItems.length ?? 0,
        }}
      />
    </StorefrontShell>
  );
}
