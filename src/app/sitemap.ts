import type { MetadataRoute } from 'next';
import { getAllSkus } from '@/lib/catalog';

const BASE_URL = 'https://bestmint.com';

const BRAND_SLUGS = ['sony', 'fujifilm', 'canon', 'nikon', 'leica'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${BASE_URL}/cameras`, lastModified: now, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${BASE_URL}/lenses`, lastModified: now, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${BASE_URL}/deals`, lastModified: now, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${BASE_URL}/index`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/compare`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE_URL}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    {
      url: `${BASE_URL}/guides/condition-crosswalk`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    { url: `${BASE_URL}/watchlist`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${BASE_URL}/methodology`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/disclosure`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const brandRoutes: MetadataRoute.Sitemap = BRAND_SLUGS.map((brand) => ({
    url: `${BASE_URL}/brands/${brand}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const skuRoutes: MetadataRoute.Sitemap = getAllSkus().map((sku) => ({
    url: `${BASE_URL}${sku.routePath}`,
    lastModified: now,
    changeFrequency: 'hourly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...brandRoutes, ...skuRoutes];
}
