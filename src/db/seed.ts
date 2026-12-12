import { db, retailers, gradeMappings, skus, listings, priceHistoryDaily } from './index';
import { SEED_RETAILERS, SEED_SKUS } from './seed-data';
import { GRADE_CROSSWALK } from '@/lib/grades';

async function main() {
  if (!db) {
    console.error('DATABASE_URL is not set. Set DATABASE_URL in .env.local before running db:seed.');
    process.exit(1);
  }

  console.log('Seeding retailers...');
  const retailerIdBySlug = new Map<string, number>();

  for (const r of SEED_RETAILERS) {
    const [row] = await db
      .insert(retailers)
      .values({
        slug: r.slug,
        name: r.name,
        affiliateNetwork: r.affiliateNetwork,
        defaultWarrantyDays: r.defaultWarrantyDays,
        defaultReturnDays: r.defaultReturnDays,
        baseCommissionPct: r.baseCommissionPct,
        trustRating: r.trustRating,
      })
      .onConflictDoUpdate({
        target: retailers.slug,
        set: {
          name: r.name,
          defaultWarrantyDays: r.defaultWarrantyDays,
          defaultReturnDays: r.defaultReturnDays,
          baseCommissionPct: r.baseCommissionPct,
          trustRating: r.trustRating,
        },
      })
      .returning({ id: retailers.id });
    retailerIdBySlug.set(r.slug, row.id);
  }

  console.log('Seeding grade mappings...');
  for (const tier of GRADE_CROSSWALK) {
    for (const [slug, rawGrade] of Object.entries(tier.dealerMap)) {
      const retailerId = retailerIdBySlug.get(slug);
      if (!retailerId) continue;
      await db
        .insert(gradeMappings)
        .values({
          retailerId,
          rawGrade,
          bestmintGrade: tier.grade,
          summary: tier.meaning,
        })
        .onConflictDoNothing();
    }
  }

  console.log(`Seeding ${SEED_SKUS.length} SKUs, listings, and 90-day history...`);
  for (const sku of SEED_SKUS) {
    const [skuRow] = await db
      .insert(skus)
      .values({
        slug: sku.slug,
        catalogNo: sku.catalogNo,
        refCode: sku.refCode,
        brand: sku.brand,
        category: sku.category,
        mount: sku.mount,
        name: sku.name,
        subtitle: sku.subtitle,
        releaseDate: sku.releaseDate,
        msrpCents: sku.msrpCents,
        fmv90dCents: sku.fmv90dCents,
        buybackFloorCents: sku.buybackFloorCents,
        retentionPct: sku.retentionPct.toFixed(2),
        specJson: sku.specJson,
        verdict: sku.verdict,
        checklistJson: sku.checklistJson,
        faqsJson: sku.faqsJson,
        imageUrl: sku.imageUrl,
        seoKeyword: sku.seoKeyword,
      })
      .onConflictDoUpdate({
        target: skus.slug,
        set: {
          msrpCents: sku.msrpCents,
          fmv90dCents: sku.fmv90dCents,
          buybackFloorCents: sku.buybackFloorCents,
          retentionPct: sku.retentionPct.toFixed(2),
          verdict: sku.verdict,
          imageUrl: sku.imageUrl,
        },
      })
      .returning({ id: skus.id });

    for (const l of sku.listings) {
      const retailerId = retailerIdBySlug.get(l.retailerSlug);
      if (!retailerId) continue;
      await db.insert(listings).values({
        skuId: skuRow.id,
        retailerId,
        externalSkuCode: l.externalSkuCode,
        rawGrade: l.rawGrade,
        bestmintGrade: l.bestmintGrade,
        priceCents: l.priceCents,
        shippingCents: l.shippingCents,
        warrantyDays: l.warrantyDays,
        returnDays: l.returnDays,
        unitNote: l.unitNote,
        accessoriesNote: l.accessoriesNote,
        affiliateUrl: l.affiliateUrl,
        soldOut: l.soldOut,
      });
    }

    for (const h of sku.history) {
      await db
        .insert(priceHistoryDaily)
        .values({
          skuId: skuRow.id,
          recordedDate: h.recordedDate,
          mintAvgCents: h.mintAvgCents,
          nearMintAvgCents: h.nearMintAvgCents,
          lowSeenCents: h.lowSeenCents,
          buybackFloorCents: h.buybackFloorCents,
        })
        .onConflictDoNothing();
    }
  }

  console.log('Seed completed successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
