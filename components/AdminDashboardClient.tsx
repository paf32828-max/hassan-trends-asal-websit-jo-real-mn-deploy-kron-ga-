'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  FolderPlus,
  ImagePlus,
  Layers,
  LogOut,
  Package,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Wallet,
} from 'lucide-react';
import type {
  AffiliateProductRecord,
  CategoryRecord,
  HomepageBannerRecord,
  PaymentMethodRecord,
  SiteSettingsRecord,
  StaticPageRecord,
} from '@/lib/db/models';
import { BrandLogo } from './BrandLogo';

type AdminTab = 'categories' | 'payments' | 'banners' | 'settings' | 'pages' | 'products';

const ICON_OPTIONS = [
  'Cpu',
  'Shirt',
  'Footprints',
  'Watch',
  'Sparkles',
  'Home',
  'ShoppingBasket',
  'HeartPulse',
  'Dumbbell',
  'Baby',
  'Gamepad2',
  'Car',
  'BookOpen',
  'Briefcase',
  'PawPrint',
  'Trees',
  'Music',
  'Wrench',
  'Luggage',
  'Laptop',
  'Gift',
  'Palette',
  'Hammer',
  'HeartHandshake',
  'Folder',
];

export function AdminDashboardClient({
  adminEmail,
  initialCategories,
  initialPaymentMethods,
  initialBanners,
  initialSettings,
  initialStaticPages,
  initialProducts,
}: {
  adminEmail: string;
  initialCategories: CategoryRecord[];
  initialPaymentMethods: PaymentMethodRecord[];
  initialBanners: HomepageBannerRecord[];
  initialSettings: SiteSettingsRecord;
  initialStaticPages: StaticPageRecord[];
  initialProducts: AffiliateProductRecord[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('categories');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRecord[]>(initialPaymentMethods);
  const [banners, setBanners] = useState<HomepageBannerRecord[]>(initialBanners);
  const [settings, setSettings] = useState<SiteSettingsRecord>(initialSettings);
  const [staticPages, setStaticPages] = useState<StaticPageRecord[]>(initialStaticPages);
  const [products, setProducts] = useState<AffiliateProductRecord[]>(initialProducts);

  // Category filter & add/edit forms
  const [catSearch, setCatSearch] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatParentId, setNewCatParentId] = useState<string>('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Folder');
  const [newCatImage, setNewCatImage] = useState('');
  const [newCatFeatured, setNewCatFeatured] = useState(false);
  const [newCatPopular, setNewCatPopular] = useState(false);

  const [editingCat, setEditingCat] = useState<CategoryRecord | null>(null);

  // Static page editor state
  const [selectedPageSlug, setSelectedPageSlug] = useState<string>(initialStaticPages[0]?.slug ?? 'about');

  // New affiliate product state (architecture ready)
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdUrl, setNewProdUrl] = useState('');
  const [newProdPlatform, setNewProdPlatform] = useState('');
  const [newProdCatId, setNewProdCatId] = useState(initialCategories[0]?.id ?? '');
  const [newProdOrigPrice, setNewProdOrigPrice] = useState('');
  const [newProdAffPrice, setNewProdAffPrice] = useState('');
  const [newProdCurrency, setNewProdCurrency] = useState('USD');

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    router.push('/admin/login');
    router.refresh();
  };

  const refreshCategories = async () => {
    const res = await fetch('/api/admin/categories');
    if (res.ok) {
      const data = (await res.json()) as { categories: CategoryRecord[] };
      setCategories(data.categories);
    }
  };

  const uploadImageFile = async (file: File): Promise<string | null> => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      body: form,
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      notify('err', data.error || 'Image upload failed.');
      return null;
    }
    notify('ok', 'Image uploaded successfully.');
    return data.url;
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        name: newCatName,
        parentId: newCatParentId || null,
        description: newCatDesc,
        iconName: newCatIcon,
        imageUrl: newCatImage,
        isFeatured: newCatFeatured,
        isPopular: newCatPopular,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      notify('err', data.error || 'Could not create category.');
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
    setNewCatImage('');
    setNewCatFeatured(false);
    setNewCatPopular(false);
    await refreshCategories();
    notify('ok', 'Category created and published.');
  };

  const handleSaveEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    const res = await fetch(`/api/admin/categories/${editingCat.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        name: editingCat.name,
        slug: editingCat.slug,
        description: editingCat.description,
        iconName: editingCat.iconName,
        imageUrl: editingCat.imageUrl ?? '',
        isFeatured: editingCat.isFeatured,
        isPopular: editingCat.isPopular,
        isHidden: editingCat.isHidden,
        seoTitle: editingCat.seoTitle ?? '',
        seoDescription: editingCat.seoDescription ?? '',
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify('err', data.error || 'Failed to update category.');
      return;
    }
    setEditingCat(null);
    await refreshCategories();
    notify('ok', 'Category updated.');
  };

  const handleToggleCategoryVisibility = async (cat: CategoryRecord) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ isHidden: !cat.isHidden }),
    });
    if (res.ok) {
      await refreshCategories();
      notify('ok', `${cat.name} is now ${!cat.isHidden ? 'hidden' : 'visible'}.`);
    }
  };

  const handleReorderCategory = async (id: string, direction: 'up' | 'down') => {
    const res = await fetch(`/api/admin/categories/${id}/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ direction }),
    });
    if (res.ok) {
      await refreshCategories();
    }
  };

  const handleDeleteCategory = async (cat: CategoryRecord) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    if (res.ok) {
      await refreshCategories();
      notify('ok', `Deleted ${cat.name} and any nested subcategories.`);
    } else {
      notify('err', 'Could not delete category.');
    }
  };

  // Payment method mutations
  const handleSavePaymentMethod = async (pm: PaymentMethodRecord) => {
    const res = await fetch('/api/admin/payment-methods', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(pm),
    });
    const data = (await res.json()) as { paymentMethod?: PaymentMethodRecord; error?: string };
    if (!res.ok || !data.paymentMethod) {
      notify('err', data.error || 'Failed to update payment method.');
      return;
    }
    setPaymentMethods((prev) =>
      prev.map((item) => (item.id === pm.id ? data.paymentMethod! : item))
    );
    notify(
      'ok',
      `${data.paymentMethod.label} updated (${data.paymentMethod.isVisible && data.paymentMethod.isEnabled ? 'Publicly Visible' : 'Hidden from Storefront'}).`
    );
  };

  const handleTogglePaymentField = async (
    pm: PaymentMethodRecord,
    field: 'isVisible' | 'isEnabled'
  ) => {
    const next = { ...pm, [field]: !pm[field] };
    setPaymentMethods((prev) => prev.map((p) => (p.id === pm.id ? next : p)));
    await handleSavePaymentMethod(next);
  };

  // Banner mutation
  const handleSaveBanner = async (banner: HomepageBannerRecord) => {
    const res = await fetch('/api/admin/banners', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(banner),
    });
    if (!res.ok) {
      notify('err', 'Could not update homepage banner.');
      return;
    }
    notify('ok', 'Homepage banner updated.');
  };

  // Site settings mutation
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      notify('err', 'Could not save website settings.');
      return;
    }
    notify('ok', 'Website branding, SEO, and settings saved.');
    router.refresh();
  };

  // Static page mutation
  const activeStaticPage = staticPages.find((p) => p.slug === selectedPageSlug) ?? staticPages[0];
  const handleSaveStaticPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStaticPage) return;
    const res = await fetch('/api/admin/pages', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(activeStaticPage),
    });
    if (!res.ok) {
      notify('err', 'Could not save page content.');
      return;
    }
    notify('ok', `Saved "${activeStaticPage.title}".`);
  };

  // Affiliate Product creation (future use)
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        title: newProdTitle,
        description: newProdDesc,
        affiliateUrl: newProdUrl,
        affiliatePlatform: newProdPlatform,
        categoryId: newProdCatId,
        originalPrice: Number(newProdOrigPrice) || 0,
        affiliatePrice: Number(newProdAffPrice) || 0,
        currency: newProdCurrency,
        isPublished: true,
      }),
    });
    const data = (await res.json()) as { product?: AffiliateProductRecord; error?: string };
    if (!res.ok || !data.product) {
      notify('err', data.error || 'Could not add affiliate product.');
      return;
    }
    setProducts((prev) => [...prev, data.product!]);
    setNewProdTitle('');
    setNewProdDesc('');
    setNewProdUrl('');
    setNewProdPlatform('');
    setNewProdOrigPrice('');
    setNewProdAffPrice('');
    notify('ok', 'Affiliate product listing added.');
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify('ok', 'Listing removed.');
    }
  };

  // Organize category hierarchy for clean tree rendering
  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)),
    [categories]
  );

  const hierarchicalRows = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    const byParent = new Map<string | null, CategoryRecord[]>();
    for (const c of sortedCategories) {
      const list = byParent.get(c.parentId ?? null) ?? [];
      list.push(c);
      byParent.set(c.parentId ?? null, list);
    }
    const rows: Array<{ category: CategoryRecord; depth: number; parentName: string | null }> = [];
    function walk(parentId: string | null, depth: number, parentName: string | null) {
      for (const item of byParent.get(parentId) ?? []) {
        if (!q || item.name.toLowerCase().includes(q) || (parentName?.toLowerCase().includes(q) ?? false)) {
          rows.push({ category: item, depth, parentName });
        }
        walk(item.id, depth + 1, item.name);
      }
    }
    walk(null, 0, null);
    return rows;
  }, [sortedCategories, catSearch]);

  const TABS: Array<{ id: AdminTab; label: string; icon: typeof Layers }> = [
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'payments', label: 'Payment Settings', icon: Wallet },
    { id: 'banners', label: 'Banners', icon: ImagePlus },
    { id: 'settings', label: 'Branding & SEO', icon: Settings },
    { id: 'pages', label: 'Pages', icon: FileText },
    { id: 'products', label: 'Affiliate Listings', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#222222]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <BrandLogo logoText={settings.logoText} logoImageUrl={settings.logoImageUrl} variant="light" />
            </Link>
            <span className="hidden sm:inline text-xs text-slate-400">·</span>
            <span className="hidden sm:inline text-xs font-semibold text-[#14213D] truncate">
              Admin Dashboard ({adminEmail})
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#14213D] hover:bg-slate-50 whitespace-nowrap"
            >
              <span>View Store</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14213D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e325c] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#FCA311]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Segmented Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#14213D] text-white'
                    : 'text-slate-600 hover:bg-[#F7F8FA] hover:text-[#14213D]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#FCA311]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Inline Toast Banner */}
        {toast && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-semibold ${
              toast.type === 'err'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-amber-200 bg-white text-[#14213D] shadow-sm'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 text-[#FCA311] shrink-0" />
            <span>{toast.text}</span>
          </div>
        )}

        {/* TAB 1: CATEGORIES & UNLIMITED NESTED SUBCATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Add Category Form */}
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <FolderPlus className="h-4 w-4 text-[#FCA311]" />
                <h2 className="font-display text-lg font-semibold text-[#14213D]">
                  Add Category / Subcategory
                </h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Category Name</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g., Smart Lighting"
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">
                  Parent Category (leave empty for Main Category)
                </label>
                <select
                  value={newCatParentId}
                  onChange={(e) => setNewCatParentId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-2.5 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                >
                  <option value="">None (Top-Level Main Category)</option>
                  {hierarchicalRows.map(({ category, depth }) => (
                    <option key={category.id} value={category.id}>
                      {'— '.repeat(depth)}
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Description</label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Brief description of this category..."
                  className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-2.5 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Icon</label>
                  <select
                    value={newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-2 text-xs"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Upload Image</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file);
                      if (url) setNewCatImage(url);
                    }}
                    className="mt-1 block w-full text-xs text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-[#14213D] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Image URL (optional)</label>
                <input
                  type="text"
                  value={newCatImage}
                  onChange={(e) => setNewCatImage(e.target.value)}
                  placeholder="/uploads/... or https://..."
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-xs"
                />
              </div>

              <div className="flex items-center gap-5 text-xs font-medium text-[#14213D]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newCatFeatured}
                    onChange={(e) => setNewCatFeatured(e.target.checked)}
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newCatPopular}
                    onChange={(e) => setNewCatPopular(e.target.checked)}
                  />
                  <span>Popular</span>
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#14213D] text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#FCA311]" />
                <span>Add Category</span>
              </button>
            </form>

            {/* Category Hierarchy Table */}
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#14213D]">
                    Category Hierarchy ({categories.length} total nodes)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Reorder, hide, edit, upload images, or nest unlimited subcategories.
                  </p>
                </div>
                <input
                  type="search"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Filter categories..."
                  className="h-9 w-full sm:w-56 rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-xs focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Edit Modal Inline Panel */}
              {editingCat && (
                <form
                  onSubmit={handleSaveEditCategory}
                  className="border-b border-slate-200 bg-amber-50/40 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-sans text-sm font-semibold text-[#14213D]">
                      Editing: {editingCat.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="text-xs text-slate-500 hover:text-[#14213D] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">Name</label>
                      <input
                        type="text"
                        required
                        value={editingCat.name}
                        onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                        className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">Slug</label>
                      <input
                        type="text"
                        required
                        value={editingCat.slug}
                        onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                        className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#14213D]">Description</label>
                      <input
                        type="text"
                        value={editingCat.description}
                        onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                        className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">SEO Title</label>
                      <input
                        type="text"
                        value={editingCat.seoTitle ?? ''}
                        onChange={(e) => setEditingCat({ ...editingCat, seoTitle: e.target.value })}
                        className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">Image URL or Upload</label>
                      <div className="mt-1 flex gap-2">
                        <input
                          type="text"
                          value={editingCat.imageUrl ?? ''}
                          onChange={(e) => setEditingCat({ ...editingCat, imageUrl: e.target.value })}
                          className="h-9 flex-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                        />
                        <label className="inline-flex h-9 items-center rounded-md bg-[#14213D] px-3 text-xs font-semibold text-white cursor-pointer">
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadImageFile(file);
                              if (url) setEditingCat({ ...editingCat, imageUrl: url });
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-4 text-xs">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={editingCat.isFeatured}
                          onChange={(e) => setEditingCat({ ...editingCat, isFeatured: e.target.checked })}
                        />
                        <span>Featured</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={editingCat.isPopular}
                          onChange={(e) => setEditingCat({ ...editingCat, isPopular: e.target.checked })}
                        />
                        <span>Popular</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="rounded-md bg-[#14213D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
                    >
                      Save Category Changes
                    </button>
                  </div>
                </form>
              )}

              <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100">
                {hierarchicalRows.map(({ category, depth, parentName }) => (
                  <div
                    key={category.id}
                    className={`flex items-center justify-between gap-3 px-5 py-3 text-sm ${
                      category.isHidden ? 'bg-slate-50/80 opacity-70' : 'bg-white'
                    }`}
                  >
                    <div
                      className="min-w-0 flex-1"
                      style={{ paddingLeft: `${depth * 20}px` }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`truncate font-medium ${
                            depth === 0 ? 'text-[#14213D] font-semibold' : 'text-[#222222]'
                          }`}
                        >
                          {category.name}
                        </span>
                        {category.isHidden && (
                          <span className="text-xs font-medium text-rose-600">Hidden</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        /{category.slug}
                        {parentName ? ` · in ${parentName}` : ' · Main Department'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(category.id, 'up')}
                        title="Move up"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#14213D] cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(category.id, 'down')}
                        title="Move down"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#14213D] cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCategoryVisibility(category)}
                        title={category.isHidden ? 'Unhide category' : 'Hide category'}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#14213D] cursor-pointer"
                      >
                        {category.isHidden ? <EyeOff className="h-3.5 w-3.5 text-rose-600" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCat(category)}
                        title="Edit category"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-[#14213D] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(category)}
                        title="Delete category"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENT ACCOUNT SETTINGS (EASYPAISA & SADAPAY HIDE/UNHIDE) */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-2xl font-semibold text-[#14213D]">
                Payment Account Visibility & Settings
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
                Control EasyPaisa and SadaPay independently. When an account is set to Hidden or Disabled, our backend excludes its account number and instructions completely from public APIs and customer-facing pages.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {paymentMethods.map((pm) => {
                const publiclyShown = pm.isVisible && pm.isEnabled;
                return (
                  <div
                    key={pm.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-[#14213D]">
                          {pm.label}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Status:{' '}
                          <span className={publiclyShown ? 'font-semibold text-[#14213D]' : 'font-semibold text-rose-600'}>
                            {publiclyShown ? 'Visible on Storefront' : 'Hidden from Storefront & Public API'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePaymentField(pm, 'isVisible')}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            pm.isVisible
                              ? 'bg-[#14213D] text-white'
                              : 'border border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {pm.isVisible ? <Eye className="h-3.5 w-3.5 text-[#FCA311]" /> : <EyeOff className="h-3.5 w-3.5" />}
                          <span>{pm.isVisible ? 'Visible' : 'Hidden'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleTogglePaymentField(pm, 'isEnabled')}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                            pm.isEnabled
                              ? 'border-slate-300 bg-[#F7F8FA] text-[#14213D]'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          }`}
                        >
                          {pm.isEnabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#14213D]">
                          Payment Method Label
                        </label>
                        <input
                          type="text"
                          value={pm.label}
                          onChange={(e) =>
                            setPaymentMethods((prev) =>
                              prev.map((item) => (item.id === pm.id ? { ...item, label: e.target.value } : item))
                            )
                          }
                          className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#14213D]">
                          Account Title
                        </label>
                        <input
                          type="text"
                          value={pm.accountTitle}
                          onChange={(e) =>
                            setPaymentMethods((prev) =>
                              prev.map((item) =>
                                item.id === pm.id ? { ...item, accountTitle: e.target.value } : item
                              )
                            )
                          }
                          className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">
                        Account Number
                      </label>
                      <input
                        type="text"
                        value={pm.accountNumber}
                        onChange={(e) =>
                          setPaymentMethods((prev) =>
                            prev.map((item) =>
                              item.id === pm.id ? { ...item, accountNumber: e.target.value } : item
                            )
                          )
                        }
                        className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 font-mono-tabular text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#14213D]">
                        Customer Payment Instructions
                      </label>
                      <textarea
                        rows={3}
                        value={pm.instructions}
                        onChange={(e) =>
                          setPaymentMethods((prev) =>
                            prev.map((item) =>
                              item.id === pm.id ? { ...item, instructions: e.target.value } : item
                            )
                          )
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <Link
                        href="/payment-information"
                        target="_blank"
                        className="text-xs font-semibold text-[#14213D] hover:text-[#FCA311] underline underline-offset-4"
                      >
                        Preview Public Payment Page →
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleSavePaymentMethod(pm)}
                        className="rounded-md bg-[#14213D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
                      >
                        Save {pm.label}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: HOMEPAGE BANNERS */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            {banners.map((banner) => (
              <div key={banner.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="font-display text-xl font-semibold text-[#14213D]">
                    Homepage Promotional Banner
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#14213D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={banner.isActive}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, isActive: e.target.checked } : b))
                        )
                      }
                    />
                    <span>Banner Active on Homepage</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14213D]">Kicker</label>
                    <input
                      type="text"
                      value={banner.kicker}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, kicker: e.target.value } : b))
                        )
                      }
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14213D]">Headline</label>
                    <input
                      type="text"
                      value={banner.title}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, title: e.target.value } : b))
                        )
                      }
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14213D]">Subtitle</label>
                    <textarea
                      rows={2}
                      value={banner.subtitle}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, subtitle: e.target.value } : b))
                        )
                      }
                      className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14213D]">Button Label</label>
                    <input
                      type="text"
                      value={banner.ctaLabel}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, ctaLabel: e.target.value } : b))
                        )
                      }
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14213D]">Button Link</label>
                    <input
                      type="text"
                      value={banner.ctaHref}
                      onChange={(e) =>
                        setBanners((prev) =>
                          prev.map((b) => (b.id === banner.id ? { ...b, ctaHref: e.target.value } : b))
                        )
                      }
                      className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#14213D]">Banner Image</label>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={banner.imageUrl}
                        onChange={(e) =>
                          setBanners((prev) =>
                            prev.map((b) => (b.id === banner.id ? { ...b, imageUrl: e.target.value } : b))
                          )
                        }
                        className="h-9 flex-1 rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-xs"
                      />
                      <label className="rounded-md bg-[#14213D] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer">
                        <span>Upload Banner Image</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(file);
                            if (url) {
                              setBanners((prev) =>
                                prev.map((b) => (b.id === banner.id ? { ...b, imageUrl: url } : b))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {banner.imageUrl && (
                  <div className="relative h-40 w-full max-w-md overflow-hidden rounded-lg border border-slate-200">
                    <Image
                      src={banner.imageUrl}
                      alt="Banner preview"
                      fill
                      sizes="448px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleSaveBanner(banner)}
                  className="rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
                >
                  Save Promotional Banner
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: WEBSITE BRANDING, CONTACT, SEO & MAINTENANCE MODE */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14213D]">
                  Branding, SEO, Contact & Maintenance
                </h2>
                <p className="text-xs text-slate-500">
                  Manage global store identity, contact details, search metadata, and site maintenance mode.
                </p>
              </div>
              <label
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer ${
                  settings.maintenanceMode
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-[#F7F8FA] text-[#14213D]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                />
                <span>{settings.maintenanceMode ? 'Maintenance Mode ON' : 'Maintenance Mode OFF'}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Store Name</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Logo Wordmark Text</label>
                <input
                  type="text"
                  value={settings.logoText}
                  onChange={(e) => setSettings({ ...settings, logoText: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#14213D]">Custom Logo Image (optional)</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={settings.logoImageUrl}
                    onChange={(e) => setSettings({ ...settings, logoImageUrl: e.target.value })}
                    placeholder="Leave blank for typographic Trends حسن mark"
                    className="h-9 flex-1 rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-xs"
                  />
                  <label className="inline-flex h-9 items-center rounded-md bg-[#14213D] px-3.5 text-xs font-semibold text-white cursor-pointer">
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImageFile(file);
                        if (url) setSettings({ ...settings, logoImageUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Contact Email</label>
                <input
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Support Hours</label>
                <input
                  type="text"
                  value={settings.supportHours}
                  onChange={(e) => setSettings({ ...settings, supportHours: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#14213D]">Operations Address</label>
                <input
                  type="text"
                  value={settings.contactAddress}
                  onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Global SEO Title</label>
                <input
                  type="text"
                  value={settings.seoTitle}
                  onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Tagline</label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#14213D]">Global SEO Description</label>
                <textarea
                  rows={2}
                  value={settings.seoDescription}
                  onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#14213D]">Maintenance Mode Message</label>
                <textarea
                  rows={2}
                  value={settings.maintenanceMessage}
                  onChange={(e) => setSettings({ ...settings, maintenanceMessage: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-md bg-[#14213D] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
            >
              Save Website Settings
            </button>
          </form>
        )}

        {/* TAB 5: STATIC PAGES */}
        {activeTab === 'pages' && activeStaticPage && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-1">
              <p className="px-2 pb-2 text-xs font-semibold text-slate-500">Editable Store Pages</p>
              {staticPages.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedPageSlug(p.slug)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    p.slug === activeStaticPage.slug
                      ? 'bg-[#14213D] text-white'
                      : 'text-[#222222] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSaveStaticPage}
              className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold text-[#14213D]">
                Edit: {activeStaticPage.title}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Page Title</label>
                <input
                  type="text"
                  value={activeStaticPage.title}
                  onChange={(e) =>
                    setStaticPages((prev) =>
                      prev.map((p) => (p.slug === activeStaticPage.slug ? { ...p, title: e.target.value } : p))
                    )
                  }
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Subtitle</label>
                <input
                  type="text"
                  value={activeStaticPage.subtitle}
                  onChange={(e) =>
                    setStaticPages((prev) =>
                      prev.map((p) =>
                        p.slug === activeStaticPage.slug ? { ...p, subtitle: e.target.value } : p
                      )
                    )
                  }
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Page Body</label>
                <textarea
                  rows={10}
                  value={activeStaticPage.body}
                  onChange={(e) =>
                    setStaticPages((prev) =>
                      prev.map((p) => (p.slug === activeStaticPage.slug ? { ...p, body: e.target.value } : p))
                    )
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm leading-relaxed"
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-[#14213D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
              >
                Save Page Content
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: AFFILIATE PRODUCT ARCHITECTURE (EMPTY INITIALLY) */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateProduct}
              className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-semibold text-[#14213D]">
                  Manual Affiliate Listing Architecture
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Add verified external affiliate items manually when ready. Collection starts empty with zero dummy products.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Product Title</label>
                <input
                  type="text"
                  required
                  value={newProdTitle}
                  onChange={(e) => setNewProdTitle(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Category</label>
                <select
                  value={newProdCatId}
                  onChange={(e) => setNewProdCatId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-2.5 text-sm"
                >
                  {hierarchicalRows.map(({ category, depth }) => (
                    <option key={category.id} value={category.id}>
                      {'— '.repeat(depth)}
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Affiliate Platform</label>
                  <input
                    type="text"
                    required
                    value={newProdPlatform}
                    onChange={(e) => setNewProdPlatform(e.target.value)}
                    placeholder="Partner Merchant"
                    className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Currency</label>
                  <input
                    type="text"
                    value={newProdCurrency}
                    onChange={(e) => setNewProdCurrency(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Original Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newProdOrigPrice}
                    onChange={(e) => setNewProdOrigPrice(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14213D]">Affiliate Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newProdAffPrice}
                    onChange={(e) => setNewProdAffPrice(e.target.value)}
                    className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">External Affiliate URL</label>
                <input
                  type="url"
                  required
                  value={newProdUrl}
                  onChange={(e) => setNewProdUrl(e.target.value)}
                  placeholder="https://merchant.example.com/item"
                  className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14213D]">Description</label>
                <textarea
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="h-10 w-full rounded-md bg-[#14213D] text-xs font-semibold text-white hover:bg-[#1e325c] cursor-pointer"
              >
                Publish Manual Affiliate Listing
              </button>
            </form>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[#14213D]">
                Published Affiliate Listings ({products.length})
              </h2>
              {products.length === 0 ? (
                <p className="mt-4 text-sm text-slate-600">
                  No products have been added yet. The storefront cleanly displays category directories without placeholder items until you publish real listings here.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {products.map((prod) => (
                    <li key={prod.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#14213D] truncate">{prod.title}</p>
                        <p className="text-xs text-slate-500">
                          {prod.affiliatePlatform} · {prod.currency} {prod.affiliatePrice}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="rounded p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
