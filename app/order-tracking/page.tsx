import type { Metadata } from 'next';
import { OrderTrackingClient } from '@/components/OrderTrackingClient';
import { StorefrontShell } from '@/components/StorefrontShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order Tracking',
  description: 'Track direct storefront orders on Trends حسن.',
  alternates: { canonical: '/order-tracking' },
};

export default function OrderTrackingPage() {
  return (
    <StorefrontShell>
      <OrderTrackingClient />
    </StorefrontShell>
  );
}
