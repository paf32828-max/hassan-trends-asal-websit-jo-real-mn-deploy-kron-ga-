import type { Metadata } from 'next';
import { ContactFormClient } from '@/components/ContactFormClient';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getSiteSettings } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the Trends حسن support and marketplace team.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <StorefrontShell>
      <ContactFormClient settings={settings} />
    </StorefrontShell>
  );
}
