import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  AffiliateLinkRecord,
  AffiliateProductRecord,
  CategoryRecord,
  CategoryTreeNode,
  ContactSubmissionRecord,
  HomepageBannerRecord,
  NewsletterSubscriberRecord,
  OrderRecord,
  PasswordResetRequestRecord,
  PaymentMethodRecord,
  PublicPaymentMethod,
  SiteSettingsRecord,
  StaticPageRecord,
  StoreDatabaseSchema,
  UserRecord,
} from './models';
import { getMongoDb, MONGO_COLLECTIONS } from './mongodb';
import { buildInitialDatabaseState } from './server-seed';
import { toSlug } from './seed-categories';

if (typeof window !== 'undefined') {
  throw new Error('repository must only be imported on the server');
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'trends-db.json');

let memoryStore: StoreDatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function ensureLocalStore(): Promise<StoreDatabaseSchema> {
  if (memoryStore) {
    return memoryStore;
  }

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabaseSchema>;
    const initial = buildInitialDatabaseState();
    memoryStore = {
      ...initial,
      ...parsed,
      siteSettings: { ...initial.siteSettings, ...(parsed.siteSettings ?? {}) },
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : initial.categories,
      paymentMethods:
        Array.isArray(parsed.paymentMethods) && parsed.paymentMethods.length > 0
          ? parsed.paymentMethods
          : initial.paymentMethods,
      banners: Array.isArray(parsed.banners) && parsed.banners.length > 0 ? parsed.banners : initial.banners,
      staticPages:
        Array.isArray(parsed.staticPages) && parsed.staticPages.length > 0 ? parsed.staticPages : initial.staticPages,
      products: Array.isArray(parsed.products) ? parsed.products : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      affiliateLinks: Array.isArray(parsed.affiliateLinks) ? parsed.affiliateLinks : [],
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers) ? parsed.newsletterSubscribers : [],
      contactSubmissions: Array.isArray(parsed.contactSubmissions) ? parsed.contactSubmissions : [],
      passwordResetRequests: Array.isArray(parsed.passwordResetRequests) ? parsed.passwordResetRequests : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
    return memoryStore;
  } catch {
    const initial = buildInitialDatabaseState();
    memoryStore = initial;
    await persistLocalStore(initial);
    return initial;
  }
}

async function persistLocalStore(state: StoreDatabaseSchema): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${DATA_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf8');
    await fs.rename(tmpFile, DATA_FILE);
  });
  await writeQueue;
}

async function readStore(): Promise<StoreDatabaseSchema> {
  const db = await getMongoDb();
  if (!db) {
    return ensureLocalStore();
  }

  // MongoDB mode: seed collections if empty on first run
  const catCount = await db.collection(MONGO_COLLECTIONS.categories).countDocuments();
  const initial = buildInitialDatabaseState();

  if (catCount === 0) {
    await db.collection(MONGO_COLLECTIONS.categories).insertMany(initial.categories);
  }
  const pmCount = await db.collection(MONGO_COLLECTIONS.paymentMethods).countDocuments();
  if (pmCount === 0) {
    await db.collection(MONGO_COLLECTIONS.paymentMethods).insertMany(initial.paymentMethods);
  }
  const settingsDoc = await db.collection(MONGO_COLLECTIONS.siteSettings).findOne({});
  if (!settingsDoc) {
    await db.collection(MONGO_COLLECTIONS.siteSettings).insertOne({ _id: 'global' as never, ...initial.siteSettings });
  }
  const bannerCount = await db.collection(MONGO_COLLECTIONS.banners).countDocuments();
  if (bannerCount === 0) {
    await db.collection(MONGO_COLLECTIONS.banners).insertMany(initial.banners);
  }
  const pageCount = await db.collection(MONGO_COLLECTIONS.staticPages).countDocuments();
  if (pageCount === 0) {
    await db.collection(MONGO_COLLECTIONS.staticPages).insertMany(initial.staticPages);
  }

  const [
    users,
    categories,
    products,
    affiliateLinks,
    paymentMethods,
    banners,
    siteSettingsDoc,
    staticPages,
    newsletterSubscribers,
    contactSubmissions,
    passwordResetRequests,
    orders,
  ] = await Promise.all([
    db.collection<UserRecord>(MONGO_COLLECTIONS.users).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<CategoryRecord>(MONGO_COLLECTIONS.categories).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<AffiliateProductRecord>(MONGO_COLLECTIONS.products).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<AffiliateLinkRecord>(MONGO_COLLECTIONS.affiliateLinks).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<PaymentMethodRecord>(MONGO_COLLECTIONS.paymentMethods).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<HomepageBannerRecord>(MONGO_COLLECTIONS.banners).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<SiteSettingsRecord>(MONGO_COLLECTIONS.siteSettings).findOne({}, { projection: { _id: 0 } }),
    db.collection<StaticPageRecord>(MONGO_COLLECTIONS.staticPages).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<NewsletterSubscriberRecord>(MONGO_COLLECTIONS.newsletterSubscribers).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<ContactSubmissionRecord>(MONGO_COLLECTIONS.contactSubmissions).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<PasswordResetRequestRecord>(MONGO_COLLECTIONS.passwordResetRequests).find({}, { projection: { _id: 0 } }).toArray(),
    db.collection<OrderRecord>(MONGO_COLLECTIONS.orders).find({}, { projection: { _id: 0 } }).toArray(),
  ]);

  return {
    users,
    categories,
    products,
    affiliateLinks,
    paymentMethods,
    banners,
    siteSettings: siteSettingsDoc ?? initial.siteSettings,
    staticPages,
    newsletterSubscribers,
    contactSubmissions,
    passwordResetRequests,
    orders,
  };
}

async function mutateLocalOrMongo(
  mutator: (state: StoreDatabaseSchema) => Promise<void> | void,
  mongoAction?: (db: NonNullable<Awaited<ReturnType<typeof getMongoDb>>>) => Promise<void>
): Promise<StoreDatabaseSchema> {
  const db = await getMongoDb();
  if (db && mongoAction) {
    await mongoAction(db);
    return readStore();
  }
  const state = await ensureLocalStore();
  await mutator(state);
  await persistLocalStore(state);
  return state;
}

export function buildCategoryTree(
  categories: CategoryRecord[],
  options: { includeHidden?: boolean } = {}
): CategoryTreeNode[] {
  const visible = options.includeHidden
    ? categories
    : categories.filter((c) => !c.isHidden);

  const byParent = new Map<string | null, CategoryRecord[]>();
  for (const cat of visible) {
    const key = cat.parentId ?? null;
    const list = byParent.get(key) ?? [];
    list.push(cat);
    byParent.set(key, list);
  }

  for (const list of byParent.values()) {
    list.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  }

  function attach(parentId: string | null, prefixSegments: string[]): CategoryTreeNode[] {
    const items = byParent.get(parentId) ?? [];
    return items.map((item) => {
      const pathSegments = [...prefixSegments, item.slug];
      return {
        ...item,
        pathSegments,
        href: `/categories/${pathSegments.join('/')}`,
        children: attach(item.id, pathSegments),
      };
    });
  }

  return attach(null, []);
}

export async function getCategories(options: { includeHidden?: boolean } = {}): Promise<CategoryRecord[]> {
  const store = await readStore();
  const list = options.includeHidden
    ? store.categories
    : store.categories.filter((c) => !c.isHidden);
  return [...list].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export async function getCategoryTree(options: { includeHidden?: boolean } = {}): Promise<CategoryTreeNode[]> {
  const categories = await getCategories(options);
  return buildCategoryTree(categories, options);
}

const SLUG_ALIASES: Record<string, string> = {
  'fashion-and-clothing': 'fashion',
  'home-and-kitchen': 'home-kitchen',
};

export async function resolveCategoryByPath(
  segments: string[],
  options: { includeHidden?: boolean } = {}
): Promise<{
  node: CategoryTreeNode;
  breadcrumbs: CategoryTreeNode[];
} | null> {
  if (!segments || segments.length === 0) return null;
  const tree = await getCategoryTree(options);

  let currentList = tree;
  let currentNode: CategoryTreeNode | undefined;
  const breadcrumbs: CategoryTreeNode[] = [];

  for (let i = 0; i < segments.length; i += 1) {
    const rawSeg = segments[i].toLowerCase();
    const normalizedSeg = i === 0 && SLUG_ALIASES[rawSeg] ? SLUG_ALIASES[rawSeg] : rawSeg;
    currentNode = currentList.find((n) => n.slug === normalizedSeg);
    if (!currentNode) {
      return null;
    }
    breadcrumbs.push(currentNode);
    currentList = currentNode.children;
  }

  if (!currentNode) return null;
  return { node: currentNode, breadcrumbs };
}

export async function searchCategories(query: string): Promise<Array<{
  category: CategoryTreeNode;
  parentName: string | null;
}>> {
  const q = query.trim().toLowerCase();
  const tree = await getCategoryTree({ includeHidden: false });
  const results: Array<{ category: CategoryTreeNode; parentName: string | null }> = [];

  function walk(nodes: CategoryTreeNode[], parentName: string | null) {
    for (const node of nodes) {
      if (
        !q ||
        node.name.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q)
      ) {
        results.push({ category: node, parentName });
      }
      if (node.children.length > 0) {
        walk(node.children, node.name);
      }
    }
  }

  walk(tree, null);
  return results;
}

export async function createCategory(input: {
  name: string;
  slug?: string;
  parentId: string | null;
  description?: string;
  iconName?: string;
  imageUrl?: string;
  isFeatured?: boolean;
  isPopular?: boolean;
  isHidden?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}): Promise<CategoryRecord> {
  const now = new Date().toISOString();
  const cleanName = input.name.trim();
  const baseSlug = toSlug(input.slug?.trim() || cleanName) || `category-${Date.now()}`;
  const store = await readStore();

  const siblingCount = store.categories.filter((c) => c.parentId === (input.parentId || null)).length;
  const slugConflict = store.categories.some(
    (c) => c.parentId === (input.parentId || null) && c.slug === baseSlug
  );
  const finalSlug = slugConflict ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const newRecord: CategoryRecord = {
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    name: cleanName,
    slug: finalSlug,
    parentId: input.parentId || null,
    description: input.description?.trim() || `Explore ${cleanName} on Trends حسن.`,
    iconName: input.iconName?.trim() || 'Folder',
    imageUrl: input.imageUrl?.trim() || undefined,
    order: siblingCount + 1,
    isHidden: Boolean(input.isHidden),
    isFeatured: Boolean(input.isFeatured),
    isPopular: Boolean(input.isPopular),
    isRecentAddition: true,
    seoTitle: input.seoTitle?.trim() || `${cleanName} | Trends حسن`,
    seoDescription: input.seoDescription?.trim() || `Browse ${cleanName} curated listings on Trends حسن.`,
    createdAt: now,
    updatedAt: now,
  };

  await mutateLocalOrMongo(
    (s) => {
      s.categories.push(newRecord);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.categories).insertOne({ ...newRecord });
    }
  );

  return newRecord;
}

export async function updateCategory(
  id: string,
  patch: Partial<Omit<CategoryRecord, 'id' | 'createdAt'>>
): Promise<CategoryRecord | null> {
  const now = new Date().toISOString();
  let updated: CategoryRecord | null = null;

  await mutateLocalOrMongo(
    (s) => {
      const idx = s.categories.findIndex((c) => c.id === id);
      if (idx === -1) return;
      const prev = s.categories[idx];
      const nextSlug = patch.slug !== undefined ? toSlug(patch.slug) || prev.slug : prev.slug;
      updated = {
        ...prev,
        ...patch,
        slug: nextSlug,
        updatedAt: now,
      };
      s.categories[idx] = updated;
    },
    async (db) => {
      const prev = await db.collection<CategoryRecord>(MONGO_COLLECTIONS.categories).findOne({ id });
      if (!prev) return;
      const nextSlug = patch.slug !== undefined ? toSlug(patch.slug) || prev.slug : prev.slug;
      const next = { ...prev, ...patch, slug: nextSlug, updatedAt: now };
      await db.collection(MONGO_COLLECTIONS.categories).updateOne({ id }, { $set: next });
      updated = next;
    }
  );

  return updated;
}

export async function deleteCategoryAndDescendants(id: string): Promise<boolean> {
  const store = await readStore();
  const toDelete = new Set<string>([id]);
  let added = true;
  while (added) {
    added = false;
    for (const cat of store.categories) {
      if (cat.parentId && toDelete.has(cat.parentId) && !toDelete.has(cat.id)) {
        toDelete.add(cat.id);
        added = true;
      }
    }
  }

  if (!store.categories.some((c) => c.id === id)) {
    return false;
  }

  await mutateLocalOrMongo(
    (s) => {
      s.categories = s.categories.filter((c) => !toDelete.has(c.id));
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.categories).deleteMany({ id: { $in: Array.from(toDelete) } });
    }
  );

  return true;
}

export async function reorderCategory(id: string, direction: 'up' | 'down'): Promise<boolean> {
  let changed = false;
  await mutateLocalOrMongo(
    (s) => {
      const target = s.categories.find((c) => c.id === id);
      if (!target) return;
      const siblings = s.categories
        .filter((c) => c.parentId === target.parentId)
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
      const idx = siblings.findIndex((c) => c.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || swapIdx < 0 || swapIdx >= siblings.length) return;

      const swapTarget = siblings[swapIdx];
      const tempOrder = target.order;
      target.order = swapTarget.order;
      swapTarget.order = tempOrder;
      if (target.order === swapTarget.order) {
        target.order = swapIdx + 1;
        swapTarget.order = idx + 1;
      }
      changed = true;
    },
    async (db) => {
      const all = await db.collection<CategoryRecord>(MONGO_COLLECTIONS.categories).find({}).toArray();
      const target = all.find((c) => c.id === id);
      if (!target) return;
      const siblings = all
        .filter((c) => c.parentId === target.parentId)
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
      const idx = siblings.findIndex((c) => c.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || swapIdx < 0 || swapIdx >= siblings.length) return;

      const swapTarget = siblings[swapIdx];
      const newTargetOrder = swapTarget.order === target.order ? swapIdx + 1 : swapTarget.order;
      const newSwapOrder = swapTarget.order === target.order ? idx + 1 : target.order;
      await Promise.all([
        db.collection(MONGO_COLLECTIONS.categories).updateOne({ id: target.id }, { $set: { order: newTargetOrder } }),
        db.collection(MONGO_COLLECTIONS.categories).updateOne({ id: swapTarget.id }, { $set: { order: newSwapOrder } }),
      ]);
      changed = true;
    }
  );
  return changed;
}

export async function getProducts(options: {
  categoryId?: string;
  query?: string;
  includeUnpublished?: boolean;
} = {}): Promise<AffiliateProductRecord[]> {
  const store = await readStore();
  let list = options.includeUnpublished
    ? store.products
    : store.products.filter((p) => p.isPublished);

  if (options.categoryId) {
    const descendantIds = new Set<string>([options.categoryId]);
    let added = true;
    while (added) {
      added = false;
      for (const c of store.categories) {
        if (c.parentId && descendantIds.has(c.parentId) && !descendantIds.has(c.id)) {
          descendantIds.add(c.id);
          added = true;
        }
      }
    }
    list = list.filter((p) => descendantIds.has(p.categoryId));
  }

  if (options.query?.trim()) {
    const q = options.query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.affiliatePlatform.toLowerCase().includes(q)
    );
  }

  return list;
}

export async function createAffiliateProduct(
  input: Omit<AffiliateProductRecord, 'id' | 'slug' | 'createdAt' | 'updatedAt'>
): Promise<AffiliateProductRecord> {
  const now = new Date().toISOString();
  const record: AffiliateProductRecord = {
    ...input,
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    slug: `${toSlug(input.title)}-${Date.now().toString().slice(-4)}`,
    createdAt: now,
    updatedAt: now,
  };

  await mutateLocalOrMongo(
    (s) => {
      s.products.push(record);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.products).insertOne({ ...record });
    }
  );

  return record;
}

export async function deleteAffiliateProduct(id: string): Promise<boolean> {
  const store = await readStore();
  if (!store.products.some((p) => p.id === id)) return false;

  await mutateLocalOrMongo(
    (s) => {
      s.products = s.products.filter((p) => p.id !== id);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.products).deleteOne({ id });
    }
  );
  return true;
}

/**
 * SECURITY: Public payment getter ONLY returns accounts where BOTH isEnabled and isVisible are true.
 * Disabled or hidden accounts and their numbers are NEVER returned to public callers.
 */
export async function getPublicPaymentMethods(): Promise<PublicPaymentMethod[]> {
  const store = await readStore();
  return store.paymentMethods
    .filter((pm) => pm.isEnabled === true && pm.isVisible === true)
    .sort((a, b) => a.order - b.order)
    .map((pm) => ({
      id: pm.id,
      provider: pm.provider,
      label: pm.label,
      accountTitle: pm.accountTitle,
      accountNumber: pm.accountNumber,
      instructions: pm.instructions,
      isEnabled: pm.isEnabled,
      isVisible: pm.isVisible,
      order: pm.order,
    }));
}

export async function getAdminPaymentMethods(): Promise<PaymentMethodRecord[]> {
  const store = await readStore();
  return [...store.paymentMethods].sort((a, b) => a.order - b.order);
}

export async function updatePaymentMethod(
  id: string,
  patch: Partial<Omit<PaymentMethodRecord, 'id' | 'provider'>>
): Promise<PaymentMethodRecord | null> {
  const now = new Date().toISOString();
  let updated: PaymentMethodRecord | null = null;

  await mutateLocalOrMongo(
    (s) => {
      const idx = s.paymentMethods.findIndex((p) => p.id === id);
      if (idx === -1) return;
      updated = {
        ...s.paymentMethods[idx],
        ...patch,
        updatedAt: now,
      };
      s.paymentMethods[idx] = updated;
    },
    async (db) => {
      const prev = await db.collection<PaymentMethodRecord>(MONGO_COLLECTIONS.paymentMethods).findOne({ id });
      if (!prev) return;
      const next = { ...prev, ...patch, updatedAt: now };
      await db.collection(MONGO_COLLECTIONS.paymentMethods).updateOne({ id }, { $set: next });
      updated = next;
    }
  );

  return updated;
}

export async function getSiteSettings(): Promise<SiteSettingsRecord> {
  const store = await readStore();
  return store.siteSettings;
}

export async function updateSiteSettings(patch: Partial<SiteSettingsRecord>): Promise<SiteSettingsRecord> {
  const now = new Date().toISOString();
  let nextSettings!: SiteSettingsRecord;

  await mutateLocalOrMongo(
    (s) => {
      nextSettings = {
        ...s.siteSettings,
        ...patch,
        socialLinks: {
          ...s.siteSettings.socialLinks,
          ...(patch.socialLinks ?? {}),
        },
        updatedAt: now,
      };
      s.siteSettings = nextSettings;
    },
    async (db) => {
      const current =
        (await db.collection<SiteSettingsRecord>(MONGO_COLLECTIONS.siteSettings).findOne({})) ??
        buildInitialDatabaseState().siteSettings;
      nextSettings = {
        ...current,
        ...patch,
        socialLinks: {
          ...current.socialLinks,
          ...(patch.socialLinks ?? {}),
        },
        updatedAt: now,
      };
      await db.collection(MONGO_COLLECTIONS.siteSettings).updateOne({}, { $set: nextSettings }, { upsert: true });
    }
  );

  return nextSettings;
}

export async function getBanners(options: { activeOnly?: boolean } = {}): Promise<HomepageBannerRecord[]> {
  const store = await readStore();
  return options.activeOnly ? store.banners.filter((b) => b.isActive) : store.banners;
}

export async function updateBanner(
  id: string,
  patch: Partial<Omit<HomepageBannerRecord, 'id'>>
): Promise<HomepageBannerRecord | null> {
  const now = new Date().toISOString();
  let updated: HomepageBannerRecord | null = null;

  await mutateLocalOrMongo(
    (s) => {
      const idx = s.banners.findIndex((b) => b.id === id);
      if (idx === -1) return;
      updated = { ...s.banners[idx], ...patch, updatedAt: now };
      s.banners[idx] = updated;
    },
    async (db) => {
      const prev = await db.collection<HomepageBannerRecord>(MONGO_COLLECTIONS.banners).findOne({ id });
      if (!prev) return;
      const next = { ...prev, ...patch, updatedAt: now };
      await db.collection(MONGO_COLLECTIONS.banners).updateOne({ id }, { $set: next });
      updated = next;
    }
  );

  return updated;
}

export async function getStaticPages(): Promise<StaticPageRecord[]> {
  const store = await readStore();
  return store.staticPages;
}

export async function getStaticPage(slug: string): Promise<StaticPageRecord | null> {
  const store = await readStore();
  return store.staticPages.find((p) => p.slug === slug) ?? null;
}

export async function updateStaticPage(
  slug: string,
  patch: Partial<Omit<StaticPageRecord, 'slug'>>
): Promise<StaticPageRecord | null> {
  const now = new Date().toISOString();
  let updated: StaticPageRecord | null = null;

  await mutateLocalOrMongo(
    (s) => {
      const idx = s.staticPages.findIndex((p) => p.slug === slug);
      if (idx === -1) return;
      updated = { ...s.staticPages[idx], ...patch, updatedAt: now };
      s.staticPages[idx] = updated;
    },
    async (db) => {
      const prev = await db.collection<StaticPageRecord>(MONGO_COLLECTIONS.staticPages).findOne({ slug });
      if (!prev) return;
      const next = { ...prev, ...patch, updatedAt: now };
      await db.collection(MONGO_COLLECTIONS.staticPages).updateOne({ slug }, { $set: next });
      updated = next;
    }
  );

  return updated;
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const store = await readStore();
  const normalized = email.trim().toLowerCase();
  return store.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const store = await readStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function hasClaimedAdmin(): Promise<boolean> {
  const store = await readStore();
  return store.users.some((u) => u.role === 'admin');
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
}): Promise<UserRecord> {
  const now = new Date().toISOString();
  const user: UserRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 12)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    role: input.role,
    wishlistProductIds: [],
    cartItems: [],
    savedAddresses: [],
    createdAt: now,
    updatedAt: now,
  };

  await mutateLocalOrMongo(
    (s) => {
      s.users.push(user);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.users).insertOne({ ...user });
    }
  );

  return user;
}

export async function updateUser(
  id: string,
  patch: Partial<Omit<UserRecord, 'id' | 'createdAt'>>
): Promise<UserRecord | null> {
  const now = new Date().toISOString();
  let updated: UserRecord | null = null;

  await mutateLocalOrMongo(
    (s) => {
      const idx = s.users.findIndex((u) => u.id === id);
      if (idx === -1) return;
      updated = { ...s.users[idx], ...patch, updatedAt: now };
      s.users[idx] = updated;
    },
    async (db) => {
      const prev = await db.collection<UserRecord>(MONGO_COLLECTIONS.users).findOne({ id });
      if (!prev) return;
      const next = { ...prev, ...patch, updatedAt: now };
      await db.collection(MONGO_COLLECTIONS.users).updateOne({ id }, { $set: next });
      updated = next;
    }
  );

  return updated;
}

export async function addNewsletterSubscriber(email: string): Promise<{ alreadySubscribed: boolean }> {
  const normalized = email.trim().toLowerCase();
  const store = await readStore();
  if (store.newsletterSubscribers.some((sub) => sub.email === normalized)) {
    return { alreadySubscribed: true };
  }

  const record: NewsletterSubscriberRecord = {
    id: `sub-${crypto.randomUUID().slice(0, 10)}`,
    email: normalized,
    subscribedAt: new Date().toISOString(),
  };

  await mutateLocalOrMongo(
    (s) => {
      s.newsletterSubscribers.push(record);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.newsletterSubscribers).insertOne({ ...record });
    }
  );

  return { alreadySubscribed: false };
}

export async function addContactSubmission(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactSubmissionRecord> {
  const record: ContactSubmissionRecord = {
    id: `msg-${crypto.randomUUID().slice(0, 10)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };

  await mutateLocalOrMongo(
    (s) => {
      s.contactSubmissions.push(record);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.contactSubmissions).insertOne({ ...record });
    }
  );

  return record;
}

export async function addPasswordResetRequest(email: string): Promise<void> {
  const record: PasswordResetRequestRecord = {
    id: `pwd-${crypto.randomUUID().slice(0, 10)}`,
    email: email.trim().toLowerCase(),
    requestedAt: new Date().toISOString(),
  };

  await mutateLocalOrMongo(
    (s) => {
      s.passwordResetRequests.push(record);
    },
    async (db) => {
      await db.collection(MONGO_COLLECTIONS.passwordResetRequests).insertOne({ ...record });
    }
  );
}

export async function findOrderByNumberAndEmail(
  orderNumber: string,
  email: string
): Promise<OrderRecord | null> {
  const store = await readStore();
  const num = orderNumber.trim().toUpperCase();
  const em = email.trim().toLowerCase();
  return (
    store.orders.find(
      (o) => o.orderNumber.toUpperCase() === num && o.customerEmail.toLowerCase() === em
    ) ?? null
  );
}
