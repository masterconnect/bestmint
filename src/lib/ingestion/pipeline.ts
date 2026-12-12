import crypto from 'node:crypto';
import { and, eq, inArray, notInArray } from 'drizzle-orm';
import {
  db,
  listings as listingsTable,
  priceAlerts,
  priceHistoryDaily,
  retailers as retailersTable,
  skus as skusTable,
} from '@/db';
import type { BestMintGrade } from '@/lib/grades';
import { fetchAvantLinkKehListings } from './connectors/avantlink-keh';
import { fetchBestBuyListings } from './connectors/bestbuy';
import { fetchEbayListings } from './connectors/ebay';
import { fetchImpactFeedListings } from './connectors/impact-feed';
import { normalizePartnerListing } from './matcher';
import type {
  ConnectorResult,
  NormalizedListing,
  PartnerRetailerSlug,
  SyncRejectionCounts,
  SyncSummary,
} from './types';

const GRADE_RANK: Record<BestMintGrade, number> = {
  MINT_PLUS: 3,
  MINT: 2,
  NEAR_MINT: 1,
};

export function gradeMeetsMinimum(
  listingGrade: BestMintGrade,
  minGrade: BestMintGrade
): boolean {
  return GRADE_RANK[listingGrade] >= GRADE_RANK[minGrade];
}

async function sendResendAlertEmail(params: {
  to: string;
  skuName: string;
  priceCents: number;
  targetPriceCents: number;
  grade: BestMintGrade;
  affiliateUrl: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const priceUsd = `$${Math.round(params.priceCents / 100).toLocaleString('en-US')}`;
  const targetUsd = `$${Math.round(params.targetPriceCents / 100).toLocaleString('en-US')}`;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'BestMint Alerts <alerts@bestmint.com>',
      to: [params.to],
      subject: `Price Drop Alert: ${params.skuName} now ${priceUsd} (${params.grade})`,
      html: `<p>A verified <strong>${params.skuName}</strong> (${params.grade}) just dropped to <strong>${priceUsd}</strong> — at or below your ${targetUsd} ceiling.</p><p><a href="${params.affiliateUrl}">View verified listing</a></p>`,
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {});
}

export async function runIngestionSync(): Promise<SyncSummary> {
  const runId = crypto.randomUUID();
  const startedAtDate = new Date();
  const startedMs = Date.now();

  const connectorResults: ConnectorResult[] = await Promise.all([
    fetchBestBuyListings(),
    fetchEbayListings(),
    fetchImpactFeedListings(),
    fetchAvantLinkKehListings(),
  ]);

  const rejections: SyncRejectionCounts = {
    defectRejected: 0,
    gradeUnmapped: 0,
    skuUnmatched: 0,
    invalidPrice: 0,
  };

  const normalized: NormalizedListing[] = [];
  let rawFetched = 0;

  for (const res of connectorResults) {
    rawFetched += res.listings.length;
    for (const raw of res.listings) {
      const outcome = normalizePartnerListing(raw);
      if (outcome.accepted) {
        normalized.push(outcome.listing);
      } else if (outcome.reason === 'defect_rejected') {
        rejections.defectRejected += 1;
      } else if (outcome.reason === 'grade_unmapped') {
        rejections.gradeUnmapped += 1;
      } else if (outcome.reason === 'sku_unmatched') {
        rejections.skuUnmatched += 1;
      } else {
        rejections.invalidPrice += 1;
      }
    }
  }

  let upsertedListings = 0;
  let markedSoldOut = 0;
  let priceHistorySnapshots = 0;
  let alertsEvaluated = 0;
  let alertsTriggered = 0;
  let dbPersisted = false;

  if (db) {
    dbPersisted = true;
    const now = new Date();
    const todayDate = now.toISOString().slice(0, 10);

    const [skuRows, retailerRows] = await Promise.all([
      db
        .select({
          id: skusTable.id,
          slug: skusTable.slug,
          name: skusTable.name,
          buybackFloorCents: skusTable.buybackFloorCents,
        })
        .from(skusTable),
      db
        .select({ id: retailersTable.id, slug: retailersTable.slug })
        .from(retailersTable),
    ]);

    const skuBySlug = new Map(skuRows.map((s) => [s.slug, s]));
    const skuById = new Map(skuRows.map((s) => [s.id, s]));
    const retailerIdBySlug = new Map(retailerRows.map((r) => [r.slug, r.id]));

    // Track seen externalSkuCodes per retailer for sold-out detection
    const seenCodesByRetailer = new Map<PartnerRetailerSlug, Set<string>>();

    for (const item of normalized) {
      const skuRow = skuBySlug.get(item.skuSlug);
      const retailerId = retailerIdBySlug.get(item.retailerSlug);
      if (!skuRow || !retailerId) continue;

      if (!seenCodesByRetailer.has(item.retailerSlug)) {
        seenCodesByRetailer.set(item.retailerSlug, new Set());
      }
      seenCodesByRetailer.get(item.retailerSlug)!.add(item.externalSkuCode);

      const existing = await db
        .select({ id: listingsTable.id })
        .from(listingsTable)
        .where(
          and(
            eq(listingsTable.retailerId, retailerId),
            eq(listingsTable.externalSkuCode, item.externalSkuCode)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(listingsTable)
          .set({
            skuId: skuRow.id,
            rawGrade: item.rawGrade,
            bestmintGrade: item.bestmintGrade,
            priceCents: item.priceCents,
            shippingCents: item.shippingCents,
            warrantyDays: item.warrantyDays,
            returnDays: item.returnDays,
            unitNote: item.unitNote,
            accessoriesNote: item.accessoriesNote,
            affiliateUrl: item.affiliateUrl,
            soldOut: item.soldOut,
            soldAt: item.soldOut ? now : null,
            lastSyncedAt: now,
          })
          .where(eq(listingsTable.id, existing[0].id));
      } else {
        await db.insert(listingsTable).values({
          skuId: skuRow.id,
          retailerId,
          externalSkuCode: item.externalSkuCode,
          rawGrade: item.rawGrade,
          bestmintGrade: item.bestmintGrade,
          priceCents: item.priceCents,
          shippingCents: item.shippingCents,
          warrantyDays: item.warrantyDays,
          returnDays: item.returnDays,
          unitNote: item.unitNote,
          accessoriesNote: item.accessoriesNote,
          affiliateUrl: item.affiliateUrl,
          soldOut: item.soldOut,
          soldAt: item.soldOut ? now : null,
          lastSyncedAt: now,
        });
      }
      upsertedListings += 1;
    }

    // Sold-out detection for retailers whose connector succeeded
    for (const res of connectorResults) {
      if (res.status !== 'success') continue;
      for (const slug of res.retailerSlugs) {
        const retailerId = retailerIdBySlug.get(slug);
        if (!retailerId) continue;
        const seen = Array.from(seenCodesByRetailer.get(slug) ?? []);
        if (seen.length === 0) continue;

        const updated = await db
          .update(listingsTable)
          .set({ soldOut: true, soldAt: now, lastSyncedAt: now })
          .where(
            and(
              eq(listingsTable.retailerId, retailerId),
              eq(listingsTable.soldOut, false),
              notInArray(listingsTable.externalSkuCode, seen)
            )
          )
          .returning({ id: listingsTable.id });

        markedSoldOut += updated.length;
      }
    }

    // Daily price_history_daily snapshot across all active DB listings
    const activeListings = await db
      .select({
        skuId: listingsTable.skuId,
        bestmintGrade: listingsTable.bestmintGrade,
        priceCents: listingsTable.priceCents,
        affiliateUrl: listingsTable.affiliateUrl,
      })
      .from(listingsTable)
      .where(eq(listingsTable.soldOut, false));

    const listingsBySkuId = new Map<number, typeof activeListings>();
    for (const row of activeListings) {
      const list = listingsBySkuId.get(row.skuId) ?? [];
      list.push(row);
      listingsBySkuId.set(row.skuId, list);
    }

    for (const [skuId, rows] of listingsBySkuId.entries()) {
      const skuRow = skuById.get(skuId);
      if (!skuRow || rows.length === 0) continue;

      const mintPrices = rows
        .filter(
          (r) => r.bestmintGrade === 'MINT_PLUS' || r.bestmintGrade === 'MINT'
        )
        .map((r) => r.priceCents);
      const nearMintPrices = rows
        .filter((r) => r.bestmintGrade === 'NEAR_MINT')
        .map((r) => r.priceCents);
      const allPrices = rows.map((r) => r.priceCents);

      const avg = (arr: number[]) =>
        Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

      const lowSeenCents = Math.min(...allPrices);
      const mintAvgCents =
        mintPrices.length > 0 ? avg(mintPrices) : avg(allPrices);
      const nearMintAvgCents =
        nearMintPrices.length > 0 ? avg(nearMintPrices) : mintAvgCents;

      await db
        .insert(priceHistoryDaily)
        .values({
          skuId,
          recordedDate: todayDate,
          mintAvgCents,
          nearMintAvgCents,
          lowSeenCents,
          buybackFloorCents: skuRow.buybackFloorCents,
        })
        .onConflictDoUpdate({
          target: [priceHistoryDaily.skuId, priceHistoryDaily.recordedDate],
          set: {
            mintAvgCents,
            nearMintAvgCents,
            lowSeenCents,
            buybackFloorCents: skuRow.buybackFloorCents,
          },
        });
      priceHistorySnapshots += 1;
    }

    // Evaluate active price_alerts against current active listings
    const activeAlerts = await db
      .select()
      .from(priceAlerts)
      .where(eq(priceAlerts.active, true));

    alertsEvaluated = activeAlerts.length;
    const oneDayAgoMs = now.getTime() - 24 * 60 * 60 * 1000;
    const triggeredAlertIds: number[] = [];

    for (const alert of activeAlerts) {
      if (
        alert.lastNotifiedAt &&
        alert.lastNotifiedAt.getTime() > oneDayAgoMs
      ) {
        continue;
      }

      const skuListings = listingsBySkuId.get(alert.skuId) ?? [];
      const matchingOffer = skuListings
        .filter(
          (l) =>
            gradeMeetsMinimum(l.bestmintGrade, alert.minGrade) &&
            l.priceCents <= alert.targetPriceCents
        )
        .sort((a, b) => a.priceCents - b.priceCents)[0];

      if (matchingOffer) {
        triggeredAlertIds.push(alert.id);
        const skuRow = skuById.get(alert.skuId);
        await sendResendAlertEmail({
          to: alert.email,
          skuName: skuRow?.name ?? `SKU #${alert.skuId}`,
          priceCents: matchingOffer.priceCents,
          targetPriceCents: alert.targetPriceCents,
          grade: matchingOffer.bestmintGrade,
          affiliateUrl: matchingOffer.affiliateUrl,
        });
      }
    }

    if (triggeredAlertIds.length > 0) {
      await db
        .update(priceAlerts)
        .set({ lastNotifiedAt: now })
        .where(inArray(priceAlerts.id, triggeredAlertIds));
      alertsTriggered = triggeredAlertIds.length;
    }
  }

  const finishedAtDate = new Date();
  const rejectedTotal =
    rejections.defectRejected +
    rejections.gradeUnmapped +
    rejections.skuUnmatched +
    rejections.invalidPrice;

  return {
    runId,
    startedAt: startedAtDate.toISOString(),
    finishedAt: finishedAtDate.toISOString(),
    durationMs: Date.now() - startedMs,
    dbPersisted,
    connectors: connectorResults.map((c) => ({
      connector: c.connector,
      retailerSlugs: c.retailerSlugs,
      status: c.status,
      reason: c.reason,
      error: c.error,
      durationMs: c.durationMs,
      rawCount: c.rawCount,
    })),
    totals: {
      rawFetched,
      normalizedAccepted: normalized.length,
      rejected: rejectedTotal,
      upsertedListings,
      markedSoldOut,
      priceHistorySnapshots,
      alertsEvaluated,
      alertsTriggered,
    },
    rejections,
  };
}
