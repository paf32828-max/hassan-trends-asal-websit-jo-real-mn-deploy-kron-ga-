export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  description: string;
  iconName: string;
  imageUrl?: string;
  order: number;
  isHidden: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  isRecentAddition?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends CategoryRecord {
  pathSegments: string[];
  href: string;
  children: CategoryTreeNode[];
}

export interface AffiliateProductRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  images: string[];
  originalPrice: number;
  affiliatePrice: number;
  currency: string;
  affiliateUrl: string;
  affiliatePlatform: string;
  categoryId: string;
  availability: 'in_stock' | 'out_of_stock' | 'check_merchant';
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AffiliateLinkRecord {
  id: string;
  productId: string;
  platform: string;
  targetUrl: string;
  clicks: number;
  createdAt: string;
}

export interface PaymentMethodRecord {
  id: string;
  provider: 'easypaisa' | 'sadapay' | 'custom';
  label: string;
  accountTitle: string;
  accountNumber: string;
  instructions: string;
  isEnabled: boolean;
  isVisible: boolean;
  order: number;
  updatedAt: string;
}

export type PublicPaymentMethod = Pick<
  PaymentMethodRecord,
  'id' | 'provider' | 'label' | 'accountTitle' | 'accountNumber' | 'instructions' | 'isEnabled' | 'isVisible' | 'order'
>;

export interface HomepageBannerRecord {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  isActive: boolean;
  updatedAt: string;
}

export interface StaticPageRecord {
  slug: string;
  title: string;
  subtitle: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface SiteSettingsRecord {
  siteName: string;
  tagline: string;
  logoText: string;
  logoImageUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  supportHours: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    twitter: string;
    youtube: string;
  };
  seoTitle: string;
  seoDescription: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  wishlistProductIds: string[];
  cartItems: CartItemRecord[];
  savedAddresses: SavedAddressRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface SavedAddressRecord {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface CartItemRecord {
  productId: string;
  quantity: number;
  addedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerName: string;
  shippingAddress: SavedAddressRecord;
  items: Array<{
    productId: string;
    title: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  paymentMethodId: string;
  paymentMethodLabel: string;
  status: 'architecture_preview' | 'pending_verification' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface ContactSubmissionRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PasswordResetRequestRecord {
  id: string;
  email: string;
  requestedAt: string;
}

export interface StoreDatabaseSchema {
  users: UserRecord[];
  categories: CategoryRecord[];
  products: AffiliateProductRecord[];
  affiliateLinks: AffiliateLinkRecord[];
  paymentMethods: PaymentMethodRecord[];
  banners: HomepageBannerRecord[];
  siteSettings: SiteSettingsRecord;
  staticPages: StaticPageRecord[];
  newsletterSubscribers: NewsletterSubscriberRecord[];
  contactSubmissions: ContactSubmissionRecord[];
  passwordResetRequests: PasswordResetRequestRecord[];
  orders: OrderRecord[];
}
