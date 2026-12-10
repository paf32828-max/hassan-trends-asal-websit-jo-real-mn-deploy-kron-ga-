import type { Metadata } from 'next';
import { PaymentInfoClient } from '@/components/PaymentInfoClient';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getPublicPaymentMethods } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Payment Information',
  description:
    'View active, verified payment methods and transfer instructions on Trends حسن.',
  alternates: { canonical: '/payment-information' },
};

export default async function PaymentInformationPage() {
  const paymentMethods = await getPublicPaymentMethods();

  return (
    <StorefrontShell>
      <PaymentInfoClient paymentMethods={paymentMethods} />
    </StorefrontShell>
  );
}
