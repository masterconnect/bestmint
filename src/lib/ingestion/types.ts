import type { BestMintGrade } from '@/lib/grades';
import type { SeedRetailer } from '@/db/seed-data';

export type PartnerRetailerSlug = SeedRetailer['slug'];

export interface RawPartnerListing {
  retailerSlug: PartnerRetailerSlug;
  externalSkuCode: string;
  title: string;
  mpn?: string | null;
  brand?: string | null;
  rawGrade: string;
  priceCents: number;
  shippingCents?: number;
  warrantyDays?: number;
  returnDays?: number;
  unitNote?: string;
  accessoriesNote?: string;
  description?: string;
  affiliateUrl: string;
  inStock?: boolean;
  fetchedAt?: string;
}

export interface NormalizedListing {
  skuSlug: string;
  skuRefCode: string;
  retailerSlug: PartnerRetailerSlug;
  externalSkuCode: string;
  rawGrade: string;
  bestmintGrade: BestMintGrade;
  priceCents: number;
  shippingCents: number;
  warrantyDays: number;
  returnDays: number;
  unitNote: string;
  accessoriesNote: string;
  affiliateUrl: string;
  soldOut: boolean;
  lastSyncedAt: string;
}

export type ConnectorStatus = 'success' | 'skipped' | 'error';

export interface ConnectorResult {
  connector: string;
  retailerSlugs: PartnerRetailerSlug[];
  status: ConnectorStatus;
  reason?: string;
  error?: string;
  durationMs: number;
  rawCount: number;
  listings: RawPartnerListing[];
}

export interface SyncRejectionCounts {
  defectRejected: number;
  gradeUnmapped: number;
  skuUnmatched: number;
  invalidPrice: number;
}

export interface SyncSummary {
  runId: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  dbPersisted: boolean;
  connectors: Array<{
    connector: string;
    retailerSlugs: PartnerRetailerSlug[];
    status: ConnectorStatus;
    reason?: string;
    error?: string;
    durationMs: number;
    rawCount: number;
  }>;
  totals: {
    rawFetched: number;
    normalizedAccepted: number;
    rejected: number;
    upsertedListings: number;
    markedSoldOut: number;
    priceHistorySnapshots: number;
    alertsEvaluated: number;
    alertsTriggered: number;
  };
  rejections: SyncRejectionCounts;
}
