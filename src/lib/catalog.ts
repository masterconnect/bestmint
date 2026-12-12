import { SEED_RETAILERS, SEED_SKUS, MINTPULSE_INDEXES, type SeedSku, type SeedListing, type SeedRetailer } from '@/db/seed-data';

export interface EnrichedListing extends SeedListing {
  retailer: SeedRetailer;
}

export interface CatalogSku extends Omit<SeedSku, 'listings'> {
  routePath: string;
  bestOffer: EnrichedListing;
  activeOfferCount: number;
  listings: EnrichedListing[];
}

const retailerMap = new Map<string, SeedRetailer>(
  SEED_RETAILERS.map((r) => [r.slug, r])
);

function enrichSku(sku: SeedSku): CatalogSku {
  const enrichedListings: EnrichedListing[] = sku.listings.map((l) => ({
    ...l,
    retailer: retailerMap.get(l.retailerSlug) ?? SEED_RETAILERS[0],
  }));

  const activeOffers = enrichedListings
    .filter((l) => !l.soldOut)
    .sort((a, b) => {
      const aIsMint = a.bestmintGrade === 'NEAR_MINT' ? 1 : 0;
      const bIsMint = b.bestmintGrade === 'NEAR_MINT' ? 1 : 0;
      if (aIsMint !== bIsMint) return aIsMint - bIsMint;
      return a.priceCents - b.priceCents;
    });

  const bestOffer = activeOffers[0] ?? enrichedListings[0];
  const routePath =
    sku.category === 'BODY' ? `/cameras/${sku.slug}` : `/lenses/${sku.slug}`;

  return {
    ...sku,
    routePath,
    bestOffer,
    activeOfferCount: activeOffers.length,
    listings: enrichedListings,
  };
}

const ENRICHED_CATALOG: CatalogSku[] = SEED_SKUS.map(enrichSku);

export function getAllSkus(): CatalogSku[] {
  return ENRICHED_CATALOG;
}

export function getCameraSkus(): CatalogSku[] {
  return ENRICHED_CATALOG.filter((s) => s.category === 'BODY');
}

export function getLensSkus(): CatalogSku[] {
  return ENRICHED_CATALOG.filter((s) => s.category === 'LENS');
}

export function getSkuBySlug(
  slug: string,
  category?: 'BODY' | 'LENS'
): CatalogSku | undefined {
  return ENRICHED_CATALOG.find(
    (s) => s.slug === slug && (!category || s.category === category)
  );
}

export function getMintPulseIndexes() {
  return MINTPULSE_INDEXES;
}
