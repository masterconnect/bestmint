import { SEED_RETAILERS, SEED_SKUS, type SeedSku } from '@/db/seed-data';
import {
  isListingRejected,
  normalizeDealerGrade,
  type BestMintGrade,
} from '@/lib/grades';
import type {
  NormalizedListing,
  PartnerRetailerSlug,
  RawPartnerListing,
} from './types';

const retailerBySlug = new Map(SEED_RETAILERS.map((r) => [r.slug, r]));

const STOP_WORDS = new Set([
  'the',
  'and',
  'with',
  'for',
  'camera',
  'mirrorless',
  'digital',
  'body',
  'only',
  'lens',
  'black',
  'silver',
  'chrome',
  'kit',
  'used',
  'open',
  'box',
  'mint',
  'like',
  'new',
  'excellent',
  'good',
  'fair',
  'condition',
]);

function compactAlphaNum(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/f\/(\d+(?:\.\d+)?)/g, 'f$1')
    .replace(/[()[\],:;]+/g, ' ')
    .split(/[\s/_-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t));
}

interface IndexedSku {
  sku: SeedSku;
  compactRef: string;
  brandLower: string;
  brandAliases: string[];
  modelTokens: string[];
}

const INDEXED_SKUS: IndexedSku[] = SEED_SKUS.map((sku) => {
  const brandLower = sku.brand.toLowerCase();
  const brandAliases = [brandLower];
  if (brandLower === 'nikon') brandAliases.push('nikkor');
  if (brandLower === 'fujifilm') brandAliases.push('fuji');

  // Remove parenthetical color suffixes like "(Silver)" or "(Black)" before extracting model tokens
  const cleanName = sku.name.replace(/\([^)]*\)/g, ' ');
  const modelTokens = tokenize(cleanName).filter(
    (t) => !brandAliases.includes(t) && t !== 'alpha'
  );

  return {
    sku,
    compactRef: compactAlphaNum(sku.refCode),
    brandLower,
    brandAliases,
    modelTokens,
  };
});

/**
 * Matches a raw partner title, optional MPN, and optional brand against SEED_SKUS.
 * Prioritizes exact MPN / refCode matches, then falls back to brand + model token scoring.
 */
export function matchCanonicalSku(input: {
  title: string;
  mpn?: string | null;
  brand?: string | null;
}): SeedSku | null {
  const rawTitle = input.title ?? '';
  const rawMpn = input.mpn ?? '';
  const compactMpn = compactAlphaNum(rawMpn);
  const compactTitle = compactAlphaNum(rawTitle);

  // 1. Direct MPN or refCode match
  for (const entry of INDEXED_SKUS) {
    if (compactMpn && (compactMpn === entry.compactRef || compactMpn.includes(entry.compactRef))) {
      return entry.sku;
    }
    if (entry.compactRef.length >= 6 && compactTitle.includes(entry.compactRef)) {
      return entry.sku;
    }
  }

  // 2. Token-based scoring using brand + model tokens
  const titleTokens = new Set(tokenize(`${input.brand ?? ''} ${rawTitle}`));
  if (titleTokens.size === 0) return null;

  let bestMatch: { sku: SeedSku; score: number } | null = null;

  for (const entry of INDEXED_SKUS) {
    const hasBrand = entry.brandAliases.some((alias) => titleTokens.has(alias));
    if (!hasBrand) continue;

    let matchedCount = 0;
    for (const token of entry.modelTokens) {
      if (titleTokens.has(token)) {
        matchedCount += 1;
      }
    }

    if (entry.modelTokens.length === 0) continue;
    const coverage = matchedCount / entry.modelTokens.length;

    // Require full or very high model token coverage so we don't confuse a7 IV vs a7R V or GM I vs GM II
    const requiredCoverage = entry.modelTokens.length <= 2 ? 1.0 : 0.8;
    if (coverage < requiredCoverage) continue;

    // Guard against Mark II / II mismatch when SKU has "ii" or doesn't
    const skuHasIi = entry.modelTokens.includes('ii');
    const titleHasIi = titleTokens.has('ii') || titleTokens.has('2');
    if (skuHasIi && !titleHasIi) continue;
    if (!skuHasIi && titleTokens.has('ii')) continue;

    // Prefer higher coverage, then more specific (longer) token lists
    const score = coverage * 100 + matchedCount * 5;
    if (!bestMatch || score > bestMatch.score) {
      bestMatch = { sku: entry.sku, score };
    }
  }

  return bestMatch ? bestMatch.sku : null;
}

/**
 * Optics-first defect filter wrapping isListingRejected from @/lib/grades.
 */
export function hasDisqualifyingDefect(raw: {
  title?: string;
  unitNote?: string;
  description?: string;
  rawGrade?: string;
}): boolean {
  const combined = [raw.title, raw.unitNote, raw.description, raw.rawGrade]
    .filter(Boolean)
    .join(' ');
  return isListingRejected(combined);
}

/**
 * Normalizes a partner's raw grade string to a BestMint grade tier.
 */
export function normalizePartnerGrade(
  retailerSlug: PartnerRetailerSlug | string,
  rawGrade: string
): BestMintGrade | null {
  return normalizeDealerGrade(retailerSlug, rawGrade);
}

export type NormalizationOutcome =
  | { accepted: true; listing: NormalizedListing; sku: SeedSku }
  | {
      accepted: false;
      reason: 'defect_rejected' | 'grade_unmapped' | 'sku_unmatched' | 'invalid_price';
    };

/**
 * Full normalization pipeline for a single raw partner listing:
 * 1. Validate price
 * 2. Optics-first defect filter
 * 3. Dealer grade crosswalk normalization
 * 4. Canonical SKU matching
 */
export function normalizePartnerListing(
  raw: RawPartnerListing
): NormalizationOutcome {
  if (!Number.isFinite(raw.priceCents) || raw.priceCents <= 0) {
    return { accepted: false, reason: 'invalid_price' };
  }

  if (
    hasDisqualifyingDefect({
      title: raw.title,
      unitNote: raw.unitNote,
      description: raw.description,
      rawGrade: raw.rawGrade,
    })
  ) {
    return { accepted: false, reason: 'defect_rejected' };
  }

  const bestmintGrade = normalizePartnerGrade(raw.retailerSlug, raw.rawGrade);
  if (!bestmintGrade) {
    return { accepted: false, reason: 'grade_unmapped' };
  }

  const sku = matchCanonicalSku({
    title: raw.title,
    mpn: raw.mpn,
    brand: raw.brand,
  });
  if (!sku) {
    return { accepted: false, reason: 'sku_unmatched' };
  }

  const retailerDefaults = retailerBySlug.get(raw.retailerSlug);

  const listing: NormalizedListing = {
    skuSlug: sku.slug,
    skuRefCode: sku.refCode,
    retailerSlug: raw.retailerSlug,
    externalSkuCode: raw.externalSkuCode,
    rawGrade: raw.rawGrade,
    bestmintGrade,
    priceCents: Math.round(raw.priceCents),
    shippingCents: Math.max(0, Math.round(raw.shippingCents ?? 0)),
    warrantyDays: raw.warrantyDays ?? retailerDefaults?.defaultWarrantyDays ?? 90,
    returnDays: raw.returnDays ?? retailerDefaults?.defaultReturnDays ?? 14,
    unitNote: (raw.unitNote ?? raw.description ?? raw.title).slice(0, 280),
    accessoriesNote: (raw.accessoriesNote ?? '').slice(0, 280),
    affiliateUrl: raw.affiliateUrl,
    soldOut: raw.inStock === false,
    lastSyncedAt: raw.fetchedAt ?? new Date().toISOString(),
  };

  return { accepted: true, listing, sku };
}
