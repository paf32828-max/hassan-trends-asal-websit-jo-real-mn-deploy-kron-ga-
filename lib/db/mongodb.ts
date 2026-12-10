import { MongoClient, type Db } from 'mongodb';

interface GlobalMongoCache {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
}

const globalWithMongo = globalThis as typeof globalThis & {
  __trendsMongoCache?: GlobalMongoCache;
};

const cache: GlobalMongoCache = globalWithMongo.__trendsMongoCache ?? {
  client: null,
  promise: null,
};

globalWithMongo.__trendsMongoCache = cache;

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return null;
  }

  if (!cache.promise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    cache.promise = client.connect().then((connected) => {
      cache.client = connected;
      return connected;
    });
  }

  try {
    const client = await cache.promise;
    const dbName = process.env.MONGODB_DB_NAME?.trim() || 'trends_hasan';
    return client.db(dbName);
  } catch (err) {
    cache.promise = null;
    cache.client = null;
    console.error('[MongoDB] Connection failed, falling back safely:', err);
    return null;
  }
}

export const MONGO_COLLECTIONS = {
  users: 'users',
  categories: 'categories',
  products: 'products',
  affiliateLinks: 'affiliate_links',
  paymentMethods: 'payment_methods',
  banners: 'banners',
  siteSettings: 'site_settings',
  staticPages: 'static_pages',
  newsletterSubscribers: 'newsletter_subscribers',
  contactSubmissions: 'contact_submissions',
  passwordResetRequests: 'password_reset_requests',
  orders: 'orders',
} as const;
