import type { ConnectorResult, RawPartnerListing } from '../types';
import { parseStructuredFeedText } from './impact-feed';

function pick(record: Record<string, string>, keys: string[]): string {
  for (const key of keys) {
    const val = record[key];
    if (val && val.trim().length > 0) return val.trim();
  }
  return '';
}

function parseUsdCents(raw: string): number {
  const num = Number(raw.replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : 0;
}

function extractKehGrade(title: string, rawCondition: string): string {
  const c = rawCondition.trim().toUpperCase();
  if (['LN', 'LN-', 'EX+', 'EX', 'BGN', 'UG'].includes(c)) return c;
  // Often KEH appends condition in title like "Sony a7 IV ... - LN-" or "(EX+)"
  const match = title.match(/\b(LN-|LN|EX\+|EX|BGN)\b/i);
  if (match) return match[1].toUpperCase();
  return rawCondition;
}

export async function fetchAvantLinkKehListings(): Promise<ConnectorResult> {
  const started = Date.now();
  const feedUrl = process.env.AVANTLINK_KEH_FEED_URL?.trim();

  if (!feedUrl) {
    return {
      connector: 'avantlink-keh',
      retailerSlugs: ['keh'],
      status: 'skipped',
      reason: 'AVANTLINK_KEH_FEED_URL is not configured',
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }

  try {
    const res = await fetch(feedUrl, {
      headers: { Accept: 'application/json, text/csv, text/plain' },
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      throw new Error(`AvantLink KEH feed returned HTTP ${res.status}`);
    }

    const text = await res.text();
    const records = parseStructuredFeedText(text);
    const fetchedAt = new Date().toISOString();
    const listings: RawPartnerListing[] = [];

    for (const rec of records) {
      const title = pick(rec, ['product_name', 'name', 'title']);
      const affiliateUrl = pick(rec, [
        'buy_link',
        'affiliate_url',
        'url',
        'link',
      ]);
      const priceCents = parseUsdCents(
        pick(rec, ['sale_price', 'retail_price', 'price'])
      );
      if (!title || !affiliateUrl || priceCents <= 0) continue;

      const rawCondition = pick(rec, [
        'condition',
        'grade',
        'keh_grade',
        'custom_1',
      ]);
      const rawGrade = extractKehGrade(title, rawCondition);
      const skuCode =
        pick(rec, ['sku', 'merchant_sku', 'id', 'product_id']) ||
        `KEH-${Math.abs(
          title
            .split('')
            .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 11)
        )}`;

      const stockRaw = pick(rec, ['in_stock', 'availability']).toLowerCase();
      const inStock =
        stockRaw === '' ||
        stockRaw === 'y' ||
        stockRaw === 'yes' ||
        stockRaw === 'true' ||
        stockRaw === '1' ||
        stockRaw === 'in stock';

      listings.push({
        retailerSlug: 'keh',
        externalSkuCode: skuCode,
        title,
        mpn: pick(rec, ['mpn', 'part_number', 'manufacturer_id']) || null,
        brand: pick(rec, ['brand_name', 'brand', 'manufacturer']) || null,
        rawGrade,
        priceCents,
        shippingCents: parseUsdCents(pick(rec, ['shipping', 'shipping_cost'])),
        warrantyDays: 180,
        returnDays: 21,
        unitNote:
          pick(rec, ['short_description', 'description']) ||
          `KEH ${rawGrade} graded unit with 180-day warranty.`,
        accessoriesNote: pick(rec, ['accessories', 'included_items']),
        description: pick(rec, ['description', 'long_description']),
        affiliateUrl,
        inStock,
        fetchedAt,
      });
    }

    return {
      connector: 'avantlink-keh',
      retailerSlugs: ['keh'],
      status: 'success',
      durationMs: Date.now() - started,
      rawCount: listings.length,
      listings,
    };
  } catch (err) {
    return {
      connector: 'avantlink-keh',
      retailerSlugs: ['keh'],
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }
}
