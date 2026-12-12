import type { MetadataRoute } from 'next';
import { getAllSkus } from '@/lib/catalog';

const BASE_URL = 'https://bestmint.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${BASE_URL}/index`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    {
      url: `${BASE_URL}/guides/condition-crosswalk`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    { url: `${BASE_URL}/methodology`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/disclosure`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const skuRoutes: MetadataRoute.Sitemap = getAllSkus().map((sku) => ({
    url: `${BASE_URL}${sku.routePath}`,
    lastModified: now,
    changeFrequency: 'hourly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...skuRoutes];
}
