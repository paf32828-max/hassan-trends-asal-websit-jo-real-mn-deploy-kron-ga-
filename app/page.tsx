import { HomeCategoriesSection } from '@/components/HomeCategoriesSection';
import { HomeHero } from '@/components/HomeHero';
import { HomeNewsletter } from '@/components/HomeNewsletter';
import { HomePromoBanner } from '@/components/HomePromoBanner';
import { StorefrontShell } from '@/components/StorefrontShell';
import { getBanners, getCategories, getCategoryTree } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [tree, allCategories, banners] = await Promise.all([
    getCategoryTree({ includeHidden: false }),
    getCategories({ includeHidden: false }),
    getBanners({ activeOnly: true }),
  ]);

  const subcategoryCount = allCategories.filter((c) => c.parentId !== null).length;
  const featured = tree.filter((c) => c.isFeatured).slice(0, 4);
  const popular = tree.filter((c) => c.isPopular).slice(0, 8);

  const customAdditions: typeof tree = [];
  function collectRecent(nodes: typeof tree) {
    for (const node of nodes) {
      if (node.isRecentAddition) {
        customAdditions.push(node);
      }
      if (node.children.length > 0) {
        collectRecent(node.children);
      }
    }
  }
  collectRecent(tree);
  const recentlyAdded =
    customAdditions.length > 0
      ? customAdditions.slice(-6).reverse()
      : tree.slice(-6).reverse();

  const activeBanner = banners[0];

  return (
    <StorefrontShell>
      <HomeHero categoryCount={tree.length} subcategoryCount={subcategoryCount} />
      <HomeCategoriesSection
        featured={featured}
        popular={popular}
        recentlyAdded={recentlyAdded}
      />
      {activeBanner && <HomePromoBanner banner={activeBanner} />}
      <HomeNewsletter />
    </StorefrontShell>
  );
}
