import type {
  ConnectorResult,
  PartnerRetailerSlug,
  RawPartnerListing,
} from '../types';

type ImpactRetailerSlug = Extract<PartnerRetailerSlug, 'mpb' | 'bh' | 'adorama'>;

interface ImpactFeedConfig {
  retailerSlug: ImpactRetailerSlug;
  envVar: string;
  url?: string;
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseStructuredFeedText(
  text: string
): Array<Record<string, string>> {
  const trimmed = text.trim();
  if (!trimmed) return [];

  // JSON feed support (array or wrapped object)
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as unknown;
    const arr = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null
        ? ((parsed as Record<string, unknown>).items ??
          (parsed as Record<string, unknown>).products ??
          (parsed as Record<string, unknown>).records ??
          (parsed as Record<string, unknown>).data ??
          [])
        : [];
    if (!Array.isArray(arr)) return [];
    return arr.map((row) => {
      const normalized: Record<string, string> = {};
      if (row && typeof row === 'object') {
        for (const [k, v] of Object.entries(row as Record<string, unknown>)) {
          normalized[k.toLowerCase()] = v == null ? '' : String(v);
        }
      }
      return normalized;
    });
  }

  // CSV or TSV feed support
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const delimiter = headerLine.includes('\t') ? '\t' : ',';
  const headers = parseCsvLine(headerLine, delimiter).map((h) =>
    h.toLowerCase().replace(/^"|"$/g, '')
  );

  const records: Array<Record<string, string>> = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i], delimiter);
    const rec: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      rec[headers[j]] = values[j] ?? '';
    }
    records.push(rec);
  }
  return records;
}

function pickField(
  record: Record<string, string>,
  keys: string[]
): string {
  for (const key of keys) {
    const val = record[key];
    if (val && val.trim().length > 0) return val.trim();
  }
  return '';
}

function parseUsdToCents(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : 0;
}

function recordToRawListing(
  retailerSlug: ImpactRetailerSlug,
  record: Record<string, string>,
  fetchedAt: string
): RawPartnerListing | null {
  const title = pickField(record, [
    'name',
    'title',
    'product_name',
    'productname',
  ]);
  const affiliateUrl = pickField(record, [
    'url',
    'affiliate_url',
    'affiliateurl',
    'tracking_url',
    'product_url',
    'link',
  ]);
  const priceCents = parseUsdToCents(
    pickField(record, ['current_price', 'sale_price', 'price', 'currentprice'])
  );

  if (!title || !affiliateUrl || priceCents <= 0) return null;

  const skuCode =
    pickField(record, ['sku', 'catalog_item_id', 'unique_id', 'id', 'item_id']) ||
    `${retailerSlug.toUpperCase()}-${Math.abs(
      title.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
    )}`;

  const rawGrade = pickField(record, [
    'condition',
    'grade',
    'raw_grade',
    'custom_condition',
    'item_condition',
  ]);
  const shippingCents = parseUsdToCents(
    pickField(record, ['shipping_cost', 'shipping', 'shipping_price'])
  );
  const stockRaw = pickField(record, [
    'stock_availability',
    'availability',
    'in_stock',
    'instock',
  ]).toLowerCase();
  const inStock =
    stockRaw === '' ||
    stockRaw === 'in stock' ||
    stockRaw === 'in_stock' ||
    stockRaw === 'true' ||
    stockRaw === '1' ||
    stockRaw === 'yes';

  return {
    retailerSlug,
    externalSkuCode: skuCode,
    title,
    mpn: pickField(record, ['mpn', 'manufacturer_part_number', 'model']) || null,
    brand: pickField(record, ['manufacturer', 'brand']) || null,
    rawGrade,
    priceCents,
    shippingCents,
    unitNote: pickField(record, ['unit_note', 'short_description', 'description']) || title,
    accessoriesNote: pickField(record, ['accessories', 'accessories_note', 'whats_included']),
    description: pickField(record, ['description', 'short_description']),
    affiliateUrl,
    inStock,
    fetchedAt,
  };
}

export async function fetchImpactFeedListings(): Promise<ConnectorResult> {
  const started = Date.now();
  const configs: ImpactFeedConfig[] = [
    {
      retailerSlug: 'mpb',
      envVar: 'IMPACT_MPB_FEED_URL',
      url: process.env.IMPACT_MPB_FEED_URL?.trim(),
    },
    {
      retailerSlug: 'bh',
      envVar: 'IMPACT_BH_FEED_URL',
      url: process.env.IMPACT_BH_FEED_URL?.trim(),
    },
    {
      retailerSlug: 'adorama',
      envVar: 'IMPACT_ADORAMA_FEED_URL',
      url: process.env.IMPACT_ADORAMA_FEED_URL?.trim(),
    },
  ];

  const activeConfigs = configs.filter((c) => Boolean(c.url));
  if (activeConfigs.length === 0) {
    return {
      connector: 'impact-feeds',
      retailerSlugs: ['mpb', 'bh', 'adorama'],
      status: 'skipped',
      reason:
        'None of IMPACT_MPB_FEED_URL, IMPACT_BH_FEED_URL, or IMPACT_ADORAMA_FEED_URL are configured',
      durationMs: Date.now() - started,
      rawCount: 0,
      listings: [],
    };
  }

  const listings: RawPartnerListing[] = [];
  const errors: string[] = [];
  const fetchedAt = new Date().toISOString();

  await Promise.all(
    activeConfigs.map(async (cfg) => {
      try {
        const res = await fetch(cfg.url!, {
          headers: { Accept: 'application/json, text/csv, text/plain' },
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) {
          throw new Error(`${cfg.envVar} returned HTTP ${res.status}`);
        }
        const text = await res.text();
        const records = parseStructuredFeedText(text);
        for (const rec of records) {
          const mapped = recordToRawListing(cfg.retailerSlug, rec, fetchedAt);
          if (mapped) listings.push(mapped);
        }
      } catch (err) {
        errors.push(
          `${cfg.retailerSlug}: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    })
  );

  const allFailed = errors.length === activeConfigs.length;

  return {
    connector: 'impact-feeds',
    retailerSlugs: activeConfigs.map((c) => c.retailerSlug),
    status: allFailed ? 'error' : 'success',
    error: errors.length > 0 ? errors.join('; ') : undefined,
    durationMs: Date.now() - started,
    rawCount: listings.length,
    listings,
  };
}
