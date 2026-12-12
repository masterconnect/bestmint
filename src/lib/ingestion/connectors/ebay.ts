import { SEED_SKUS } from '@/db/seed-data';
import type { ConnectorResult, RawPartnerListing } from '../types';

interface EbayTokenResponse {
  access_token?: string;
  expires_in?: number;
}

interface EbayItemSummary {
  itemId?: string;
  title?: string;
  condition?: string;
  conditionId?: string;
  price?: { value?: string; currency?: string };
  shippingOptions?: Array<{
    shippingCost?: { value?: string; currency?: string };
  }>;
  itemWebUrl?: string;
  itemAffiliateWebUrl?: string;
  shortDescription?: string;
  seller?: {
    username?: string;
    feedbackPercentage?: string;
    feedbackScore?: number;
  };
  topRatedBuyingExperience?: boolean;
}

function mapEbayCondition(condition?: string, conditionId?: string): string {
  const c = (condition ?? '').toLowerCase();
  if (conditionId === '1500' || c.includes('open box')) {
    return 'Open Box';
  }
  if (
    conditionId === '2000' ||
    c.includes('certified') ||
    c.includes('refurbished')
  ) {
    return 'Certified Refurbished';
  }
  if (c.includes('mint') || c.includes('like new') || conditionId === '2750') {
    return 'Used - Near Mint';
  }
  return condition ?? 'Used';
}

async function getEbayAccessToken(
  clientId: string,
  clientSecret: string
): Promise<string> {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    'base64'
  );
  const res = await fetch('https://api.ebay.com/identity/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope',
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    throw new Error(`eBay OAuth token request failed with HTTP ${res.status}`);
  }

  const data = (await res.json()) as EbayTokenResponse;
  if (!data.access_token) {
    throw new Error('eBay OAuth response missing access_token');
  }
  return data.access_token;
}

export async function fetchEbayListings(): Promise<ConnectorResult> {
  const started = Date.now();
  const clientId = process.env.EBAY_CLIENT_ID?.trim();
  const clientSecret = process.env.EBAY_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return {
      connector: 'ebay-browse',
      retailerSlugs: ['ebay'],
      status: 'skipped',
      reason: 'EBAY_CLIENT_ID or EBAY_CLIENT_SECRET is not configured',
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }

  try {
    const token = await getEbayAccessToken(clientId, clientSecret);
    const listings: RawPartnerListing[] = [];
    const fetchedAt = new Date().toISOString();

    for (const sku of SEED_SKUS) {
      const q = encodeURIComponent(sku.name.replace(/\([^)]*\)/g, '').trim());
      // Filter to US items, fixed price, Open Box (1500) / Certified Refurbished (2000) / Like New (2750)
      const filter = encodeURIComponent(
        'buyingOptions:{FIXED_PRICE},itemLocationCountry:US,conditionIds:{1500|2000|2750}'
      );
      const url = `https://api.ebay.com/buy/browse/v1/item_summary/search?q=${q}&filter=${filter}&limit=8`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(12000),
      });

      if (!res.ok) continue;

      const json = (await res.json()) as {
        itemSummaries?: EbayItemSummary[];
      };

      for (const item of json.itemSummaries ?? []) {
        if (item.price?.currency && item.price.currency !== 'USD') continue;
        const priceUsd = Number(item.price?.value ?? 0);
        if (!Number.isFinite(priceUsd) || priceUsd <= 0) continue;

        const feedbackPct = Number(item.seller?.feedbackPercentage ?? 0);
        // Require high-trust sellers (Top Rated or >= 99.0% positive feedback)
        if (!item.topRatedBuyingExperience && feedbackPct < 99.0) continue;

        const shippingUsd = Number(
          item.shippingOptions?.[0]?.shippingCost?.value ?? 0
        );
        const rawGrade = mapEbayCondition(item.condition, item.conditionId);

        listings.push({
          retailerSlug: 'ebay',
          externalSkuCode: `EBAY-${(item.itemId ?? '').replace(/[^a-zA-Z0-9-]/g, '')}`,
          title: item.title ?? '',
          mpn: sku.refCode,
          brand: sku.brand,
          rawGrade,
          priceCents: Math.round(priceUsd * 100),
          shippingCents: Number.isFinite(shippingUsd)
            ? Math.round(shippingUsd * 100)
            : 0,
          warrantyDays: rawGrade === 'Certified Refurbished' ? 730 : 30,
          returnDays: 30,
          unitNote:
            item.shortDescription ??
            `eBay ${rawGrade} from ${item.seller?.username ?? 'Top Rated US Seller'} (${item.seller?.feedbackPercentage ?? '99+'}% feedback).`,
          accessoriesNote: 'Covered by eBay Money Back Guarantee.',
          description: item.shortDescription ?? '',
          affiliateUrl:
            item.itemAffiliateWebUrl ??
            item.itemWebUrl ??
            'https://www.ebay.com',
          inStock: true,
          fetchedAt,
        });
      }
    }

    return {
      connector: 'ebay-browse',
      retailerSlugs: ['ebay'],
      status: 'success',
      durationMs: Date.now() - started,
      rawCount: listings.length,
      listings,
    };
  } catch (err) {
    return {
      connector: 'ebay-browse',
      retailerSlugs: ['ebay'],
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }
}
