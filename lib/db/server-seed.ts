import type {
  HomepageBannerRecord,
  PaymentMethodRecord,
  SiteSettingsRecord,
  StaticPageRecord,
  StoreDatabaseSchema,
} from './models';
import { buildSeedCategories } from './seed-categories';

if (typeof window !== 'undefined') {
  throw new Error('server-seed must only be imported on the server');
}

export function buildInitialSiteSettings(): SiteSettingsRecord {
  const now = '2026-01-01T00:00:00.000Z';
  return {
    siteName: 'Trends حسن',
    tagline: 'Curated Global Affiliate Marketplace',
    logoText: 'Trends حسن',
    logoImageUrl: '',
    contactEmail: 'support@trendshasan.com',
    contactPhone: 'Available via Contact Form',
    contactAddress: 'Global Digital Storefront — Lahore & International Operations',
    supportHours: 'Monday – Saturday, 09:00 – 18:00 PKT',
    socialLinks: {
      facebook: 'https://facebook.com',
      instagram: 'https://instagram.com',
      twitter: 'https://x.com',
      youtube: 'https://youtube.com',
    },
    seoTitle: 'Trends حسن – Curated Global Affiliate eCommerce Marketplace',
    seoDescription:
      'Explore 24 global shopping departments and curated affiliate collections at Trends حسن. Clean architecture ready for verified international merchants.',
    maintenanceMode: false,
    maintenanceMessage:
      'Trends حسن is currently undergoing scheduled catalog and infrastructure maintenance. We will return shortly.',
    updatedAt: now,
  };
}

export function buildInitialBanners(): HomepageBannerRecord[] {
  const now = '2026-01-01T00:00:00.000Z';
  return [
    {
      id: 'banner-main-promo',
      kicker: 'Global Marketplace Architecture',
      title: 'Twenty-Four Departments, Curated Without Clutter.',
      subtitle:
        'Browse structured international categories from Electronics and Modest Fashion to Home & Living. Manual affiliate listings and verified merchant links are curated directly by our editorial team.',
      ctaLabel: 'Explore All Categories',
      ctaHref: '/categories',
      imageUrl: '/images/promo-curated.jpg',
      isActive: true,
      updatedAt: now,
    },
  ];
}

export function buildInitialPaymentMethods(): PaymentMethodRecord[] {
  const now = '2026-01-01T00:00:00.000Z';
  return [
    {
      id: 'pm-easypaisa',
      provider: 'easypaisa',
      label: 'EasyPaisa',
      accountTitle: 'Trends حسن Official',
      accountNumber: process.env.EASYPAISA_ACCOUNT?.trim() || '+923365467441',
      instructions:
        'Send the exact order amount via your EasyPaisa mobile app or nearest EasyPaisa agent. Keep your transaction ID ready for order confirmation.',
      isEnabled: true,
      isVisible: true,
      order: 1,
      updatedAt: now,
    },
    {
      id: 'pm-sadapay',
      provider: 'sadapay',
      label: 'SadaPay',
      accountTitle: 'Trends حسن Official',
      accountNumber: process.env.SADAPAY_ACCOUNT?.trim() || '+93209871210',
      instructions:
        'Transfer directly from any Pakistani bank or mobile wallet using IBFT / Raast to our SadaPay account number, and include your reference number.',
      isEnabled: true,
      isVisible: true,
      order: 2,
      updatedAt: now,
    },
  ];
}

export function buildInitialStaticPages(): StaticPageRecord[] {
  const now = '2026-01-01T00:00:00.000Z';
  return [
    {
      slug: 'about',
      title: 'About Trends حسن',
      subtitle: 'A disciplined international marketplace built on clarity, trust, and verified curation.',
      body: `Trends حسن is designed to bring the breadth of global marketplaces like Amazon and Daraz into an uncluttered, editorial shopping directory.

Instead of overwhelming shoppers with automated clutter or unverified listings, Trends حسن organizes 24 core departments and hundreds of specialized subcategories into a clean, searchable hierarchy. Every future product listing is manually reviewed and paired with transparent affiliate or direct fulfillment metadata.

Our architecture supports multi-device browsing, real database persistence via MongoDB, backend-controlled payment visibility, and dedicated merchant link transparency.`,
      seoTitle: 'About Us | Trends حسن',
      seoDescription: 'Learn about Trends حسن, our curated global affiliate marketplace architecture, and our editorial standards.',
      updatedAt: now,
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      subtitle: 'How Trends حسن collects, stores, and protects visitor and account information.',
      body: `At Trends حسن, protecting your personal data is central to our marketplace design.

1. Information We Collect
We collect only the information you voluntarily submit, including account registration details (name and email), contact inquiries, newsletter subscriptions, and saved wishlist or cart preferences.

2. Authentication & Security
Account passwords are salted and hashed on the server using cryptographic scrypt functions. Session tokens are signed and transmitted securely. Payment account visibility is strictly governed by server-side access controls.

3. Third-Party Affiliate Destinations
When you follow an external affiliate product link in the future, you will be redirected to the respective merchant platform, whose own privacy policy applies to purchases completed on their website.

4. Contact
For privacy inquiries or data deletion requests, reach us via the Contact Us page.`,
      seoTitle: 'Privacy Policy | Trends حسن',
      seoDescription: 'Read the Privacy Policy for Trends حسن covering account security, cookies, and affiliate redirects.',
      updatedAt: now,
    },
    {
      slug: 'terms-and-conditions',
      title: 'Terms & Conditions',
      subtitle: 'Guidelines governing your use of the Trends حسن marketplace and directory.',
      body: `Welcome to Trends حسن. By accessing or browsing this website, you agree to the following terms:

1. Marketplace & Affiliate Architecture
Trends حسن operates as a curated eCommerce directory and affiliate marketplace. Product availability, merchant pricing, and fulfillment terms for externally linked items are determined by the respective partner merchant at the time of purchase.

2. Accuracy & Transparency
We do not publish fabricated prices, artificial ratings, or automated placeholder listings. Products appear only when manually curated and published by store administrators.

3. Account Responsibility
Registered users are responsible for maintaining the confidentiality of their login credentials and notifying us of any unauthorized access.

4. Intellectual Property
The Trends حسن brand identity, typography, category architecture, and editorial content may not be reproduced without written permission.`,
      seoTitle: 'Terms & Conditions | Trends حسن',
      seoDescription: 'Review the Terms and Conditions for using the Trends حسن global affiliate marketplace.',
      updatedAt: now,
    },
    {
      slug: 'shipping-policy',
      title: 'Shipping Policy',
      subtitle: 'Delivery and fulfillment standards across affiliate partners and direct orders.',
      body: `Trends حسن is structured to support both affiliate partner fulfillment and direct storefront checkout workflows.

1. Affiliate Merchant Fulfillment
For curated affiliate items, shipping timelines, carrier options, regional availability, and delivery fees are managed directly by the destination merchant. Shipping details will be displayed transparently prior to completing checkout on the merchant platform.

2. Direct Storefront Fulfillment Architecture
Where direct fulfillment is enabled by store administrators, dispatch schedules, courier tracking integrations, and regional delivery windows will be clearly stated on checkout and order tracking pages.

3. International & Local Coverage
Category structure spans local and international goods; regional delivery eligibility depends on the specific merchant or courier integration configured.`,
      seoTitle: 'Shipping Policy | Trends حسن',
      seoDescription: 'Understand how shipping, courier tracking, and merchant fulfillment operate at Trends حسن.',
      updatedAt: now,
    },
    {
      slug: 'return-refund-policy',
      title: 'Return & Refund Policy',
      subtitle: 'Clear expectations for returns, exchanges, and merchant-handled refunds.',
      body: `Because Trends حسن connects shoppers with curated affiliate items as well as direct storefront orders:

1. Affiliate Purchases
Items purchased after redirecting to an external affiliate merchant are governed by that merchant's official return, warranty, and refund policy. Always review the destination merchant's return window before completing your purchase.

2. Direct Storefront Architecture
For any direct manual orders processed through configured payment accounts, refund eligibility and inspection procedures are coordinated through our customer support team using your Order Reference ID.

3. Support Assistance
If you need help identifying the appropriate merchant return channel, contact our team with your order reference and inquiry details.`,
      seoTitle: 'Return & Refund Policy | Trends حسن',
      seoDescription: 'Read the Return and Refund Policy for Trends حسن affiliate and direct purchases.',
      updatedAt: now,
    },
    {
      slug: 'affiliate-disclosure',
      title: 'Affiliate Disclosure',
      subtitle: 'Full transparency regarding external merchant links and commission relationships.',
      body: `Trends حسن is an independent affiliate eCommerce marketplace.

1. How Affiliate Links Work
When affiliate products are manually added to our catalog, external purchase buttons will link directly to verified partner merchants. Clicking an affiliate link and completing a qualifying purchase may earn Trends حسن a commission at no additional cost to you.

2. No Artificial Markup or Bias
Affiliate partnerships never inflate the price you pay on a merchant website. We do not fabricate discounts, fake reviews, or misleading urgency timers.

3. Active Integrations Notice
Trends حسن does not claim affiliation with any external network unless explicitly configured and disclosed on the active product listing.`,
      seoTitle: 'Affiliate Disclosure | Trends حسن',
      seoDescription: 'Read the Trends حسن Affiliate Disclosure explaining external merchant links and commission transparency.',
      updatedAt: now,
    },
    {
      slug: 'faq',
      title: 'Frequently Asked Questions',
      subtitle: 'Answers about categories, affiliate architecture, accounts, and payment visibility.',
      body: `Find answers to common questions regarding how Trends حسن is organized and how upcoming listings and checkout features work.`,
      seoTitle: 'Frequently Asked Questions | Trends حسن',
      seoDescription: 'Browse answers to frequently asked questions about Trends حسن.',
      updatedAt: now,
    },
  ];
}

export function buildInitialDatabaseState(): StoreDatabaseSchema {
  return {
    users: [],
    categories: buildSeedCategories(),
    products: [], // Intentionally empty — zero dummy products
    affiliateLinks: [],
    paymentMethods: buildInitialPaymentMethods(),
    banners: buildInitialBanners(),
    siteSettings: buildInitialSiteSettings(),
    staticPages: buildInitialStaticPages(),
    newsletterSubscribers: [],
    contactSubmissions: [],
    passwordResetRequests: [],
    orders: [],
  };
}
