import type { MetadataRoute } from 'next';
import { getCategoryTree } from '@/lib/db/repository';
import type { CategoryTreeNode } from '@/lib/db/models';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const now = new Date();

  const staticRoutes = [
    '',
    '/categories',
    '/about',
    '/contact',
    '/faq',
    '/privacy-policy',
    '/terms-and-conditions',
    '/shipping-policy',
    '/return-refund-policy',
    '/affiliate-disclosure',
    '/payment-information',
    '/order-tracking',
    '/search',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const tree = await getCategoryTree({ includeHidden: false });

  function addCategoryNodes(nodes: CategoryTreeNode[]) {
    for (const node of nodes) {
      entries.push({
        url: `${baseUrl}${node.href}`,
        lastModified: new Date(node.updatedAt || now),
        changeFrequency: 'weekly',
        priority: node.parentId === null ? 0.85 : 0.7,
      });
      if (node.children.length > 0) {
        addCategoryNodes(node.children);
      }
    }
  }

  addCategoryNodes(tree);
  return entries;
}
