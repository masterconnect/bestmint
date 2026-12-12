import { SEED_SKUS } from '@/db/seed-data';
import type { ConnectorResult, RawPartnerListing } from '../types';

interface BestBuyOpenBoxOffer {
  condition?: string;
  prices?: {
    current?: number;
    regular?: number;
  };
}

interface BestBuyOpenBoxProduct {
  sku?: string;
  names?: { title?: string };
  links?: { web?: string };
  offers?: BestBuyOpenBoxOffer[];
}

interface BestBuyProductSearchItem {
  sku?: number;
  name?: string;
  manufacturer?: string;
  modelNumber?: string;
  salePrice?: number;
  regularPrice?: number;
  url?: string;
  onlineAvailability?: boolean;
  condition?: string;
  shortDescription?: string;
}

function mapBestBuyCondition(condition?: string): string {
  const c = (condition ?? '').trim().toLowerCase();
  if (c.includes('excellent')) return 'Open-Box Excellent';
  if (c.includes('good')) return 'Open-Box Good';
  if (c.includes('fair')) return 'Open-Box Fair';
  if (c.includes('certified')) return 'Open-Box Excellent';
  return condition || 'Open-Box Good';
}

export async function fetchBestBuyListings(): Promise<ConnectorResult> {
  const started = Date.now();
  const apiKey = process.env.BESTBUY_API_KEY?.trim();

  if (!apiKey) {
    return {
      connector: 'bestbuy-openbox',
      retailerSlugs: ['bestbuy'],
      status: 'skipped',
      reason: 'BESTBUY_API_KEY is not configured',
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }

  try {
    const listings: RawPartnerListing[] = [];
    const fetchedAt = new Date().toISOString();

    // 1. Query Best Buy Products API for our tracked model numbers / refCodes
    const refQueries = SEED_SKUS.map((s) => s.refCode).slice(0, 15);
    const filterExpr = refQueries
      .map((code) => `modelNumber=${encodeURIComponent(code)}`)
      .join('|');
    const productsUrl =
      `https://api.bestbuy.com/v1/products(${filterExpr})` +
      `?apiKey=${encodeURIComponent(apiKey)}&format=json&pageSize=50` +
      `&show=sku,name,manufacturer,modelNumber,salePrice,regularPrice,url,onlineAvailability,condition,shortDescription`;

    const prodRes = await fetch(productsUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });

    if (!prodRes.ok) {
      throw new Error(`Best Buy Products API returned HTTP ${prodRes.status}`);
    }

    const prodJson = (await prodRes.json()) as {
      products?: BestBuyProductSearchItem[];
    };
    const products = prodJson.products ?? [];

    const skuToMeta = new Map<string, BestBuyProductSearchItem>();
    for (const p of products) {
      if (p.sku) skuToMeta.set(String(p.sku), p);
    }

    // 2. Query Best Buy Open-Box API for matched SKUs
    const bbSkus = Array.from(skuToMeta.keys());
    if (bbSkus.length > 0) {
      const openBoxUrl =
        `https://api.bestbuy.com/beta/products/openBox(sku%20in(${bbSkus.join(',')}))` +
        `?apiKey=${encodeURIComponent(apiKey)}`;

      const obRes = await fetch(openBoxUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });

      if (obRes.ok) {
        const obJson = (await obRes.json()) as {
          results?: BestBuyOpenBoxProduct[];
        };

        for (const item of obJson.results ?? []) {
          const skuStr = item.sku ? String(item.sku) : '';
          const meta = skuToMeta.get(skuStr);
          for (const offer of item.offers ?? []) {
            const priceUsd = offer.prices?.current;
            if (!priceUsd || priceUsd <= 0) continue;
            const rawGrade = mapBestBuyCondition(offer.condition);
            listings.push({
              retailerSlug: 'bestbuy',
              externalSkuCode: `BBY-OB-${skuStr}-${rawGrade.replace(/\s+/g, '').toUpperCase()}`,
              title: item.names?.title ?? meta?.name ?? '',
              mpn: meta?.modelNumber ?? null,
              brand: meta?.manufacturer ?? null,
              rawGrade,
              priceCents: Math.round(priceUsd * 100),
              shippingCents: 0,
              warrantyDays: 365,
              returnDays: 15,
              unitNote: `Best Buy ${rawGrade}. Geek Squad verified open-box unit.`,
              accessoriesNote: 'Original or replacement essentials included per Best Buy tier.',
              description: meta?.shortDescription ?? '',
              affiliateUrl:
                item.links?.web ??
                meta?.url ??
                `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(skuStr)}`,
              inStock: true,
              fetchedAt,
            });
          }
        }
      }
    }

    return {
      connector: 'bestbuy-openbox',
      retailerSlugs: ['bestbuy'],
      status: 'success',
      durationMs: Date.now() - started,
      rawCount: listings.length,
      listings,
    };
  } catch (err) {
    return {
      connector: 'bestbuy-openbox',
      retailerSlugs: ['bestbuy'],
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }
}
