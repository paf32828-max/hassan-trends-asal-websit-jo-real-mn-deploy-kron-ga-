import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getSiteSettings } from '@/lib/db/repository';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoTitle || 'Trends حسن – Curated Global Affiliate Marketplace',
      template: '%s | Trends حسن',
    },
    description:
      settings.seoDescription ||
      'Explore 24 global shopping departments and curated affiliate collections on Trends حسن.',
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      siteName: 'Trends حسن',
      title: settings.seoTitle || 'Trends حسن – Curated Global Affiliate Marketplace',
      description:
        settings.seoDescription ||
        'Explore 24 global shopping departments and curated affiliate collections on Trends حسن.',
      url: baseUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seoTitle || 'Trends حسن – Curated Global Affiliate Marketplace',
      description:
        settings.seoDescription ||
        'Explore 24 global shopping departments and curated affiliate collections on Trends حسن.',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Trends حسن',
        url: baseUrl,
      },
      {
        '@type': 'WebSite',
        name: 'Trends حسن',
        url: baseUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#F7F8FA] text-[#222222] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
