import { NextRequest, NextResponse } from 'next/server';
import { and, asc, eq } from 'drizzle-orm';
import {
  db,
  listings as listingsTable,
  retailers as retailersTable,
  skus as skusTable,
} from '@/db';
import { getAllSkus } from '@/lib/catalog';
import type { BestMintGrade } from '@/lib/grades';

const VALID_GRADES = new Set<BestMintGrade>(['MINT_PLUS', 'MINT', 'NEAR_MINT']);

export interface ApiListingItem {
  externalSkuCode: string;
  skuSlug: string;
  skuName: string;
  skuRefCode: string;
  brand: string;
  category: 'BODY' | 'LENS';
  routePath: string;
  retailerSlug: string;
  retailerName: string;
  rawGrade: string;
  bestmintGrade: BestMintGrade;
  priceCents: number;
  shippingCents: number;
  warrantyDays: number;
  returnDays: number;
  unitNote: string;
  accessoriesNote: string;
  affiliateUrl: string;
  goUrl: string;
  soldOut: boolean;
  lastSyncedAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const skuFilter = searchParams.get('sku')?.trim().toLowerCase() || '';
  const brandFilter = searchParams.get('brand')?.trim().toLowerCase() || '';
  const categoryParam = searchParams.get('category')?.trim().toUpperCase() || '';
  const gradeParam = searchParams.get('grade')?.trim().toUpperCase() || '';
  const includeSoldOut = searchParams.get('includeSoldOut') === 'true';

  const categoryFilter: 'BODY' | 'LENS' | null =
    categoryParam === 'BODY' || categoryParam === 'CAMERAS' || categoryParam === 'CAMERA'
      ? 'BODY'
      : categoryParam === 'LENS' || categoryParam === 'LENSES'
        ? 'LENS'
        : null;

  const gradeFilter: BestMintGrade | null = VALID_GRADES.has(
    gradeParam as BestMintGrade
  )
    ? (gradeParam as BestMintGrade)
    : null;

  if (db) {
    try {
      const conditions = [];
      if (!includeSoldOut) {
        conditions.push(eq(listingsTable.soldOut, false));
      }
      if (gradeFilter) {
        conditions.push(eq(listingsTable.bestmintGrade, gradeFilter));
      }
      if (categoryFilter) {
        conditions.push(eq(skusTable.category, categoryFilter));
      }

      const rows = await db
        .select({
          externalSkuCode: listingsTable.externalSkuCode,
          rawGrade: listingsTable.rawGrade,
          bestmintGrade: listingsTable.bestmintGrade,
          priceCents: listingsTable.priceCents,
          shippingCents: listingsTable.shippingCents,
          warrantyDays: listingsTable.warrantyDays,
          returnDays: listingsTable.returnDays,
          unitNote: listingsTable.unitNote,
          accessoriesNote: listingsTable.accessoriesNote,
          affiliateUrl: listingsTable.affiliateUrl,
          soldOut: listingsTable.soldOut,
          lastSyncedAt: listingsTable.lastSyncedAt,
          skuSlug: skusTable.slug,
          skuName: skusTable.name,
          skuRefCode: skusTable.refCode,
          brand: skusTable.brand,
          category: skusTable.category,
          retailerSlug: retailersTable.slug,
          retailerName: retailersTable.name,
        })
        .from(listingsTable)
        .innerJoin(skusTable, eq(listingsTable.skuId, skusTable.id))
        .innerJoin(
          retailersTable,
          eq(listingsTable.retailerId, retailersTable.id)
        )
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(listingsTable.priceCents));

      const filtered: ApiListingItem[] = rows
        .filter((r) => {
          if (skuFilter && r.skuSlug.toLowerCase() !== skuFilter) return false;
          if (brandFilter && r.brand.toLowerCase() !== brandFilter) return false;
          return true;
        })
        .map((r) => {
          const routePath =
            r.category === 'BODY'
              ? `/cameras/${r.skuSlug}`
              : `/lenses/${r.skuSlug}`;
          return {
            externalSkuCode: r.externalSkuCode,
            skuSlug: r.skuSlug,
            skuName: r.skuName,
            skuRefCode: r.skuRefCode,
            brand: r.brand,
            category: r.category,
            routePath,
            retailerSlug: r.retailerSlug,
            retailerName: r.retailerName,
            rawGrade: r.rawGrade,
            bestmintGrade: r.bestmintGrade,
            priceCents: r.priceCents,
            shippingCents: r.shippingCents,
            warrantyDays: r.warrantyDays,
            returnDays: r.returnDays,
            unitNote: r.unitNote,
            accessoriesNote: r.accessoriesNote,
            affiliateUrl: r.affiliateUrl,
            goUrl: `/go/${encodeURIComponent(r.externalSkuCode)}?src=${encodeURIComponent(routePath)}`,
            soldOut: r.soldOut,
            lastSyncedAt: r.lastSyncedAt.toISOString(),
          };
        });

      return NextResponse.json(
        {
          count: filtered.length,
          source: 'postgres',
          listings: filtered,
        },
        { status: 200 }
      );
    } catch {
      // Fall through to static catalog if DB is unreachable
    }
  }

  // Fallback to enriched catalog data when DATABASE_URL is unset
  const nowIso = new Date().toISOString();
  const catalogSkus = getAllSkus();
  const items: ApiListingItem[] = [];

  for (const sku of catalogSkus) {
    if (skuFilter && sku.slug.toLowerCase() !== skuFilter) continue;
    if (brandFilter && sku.brand.toLowerCase() !== brandFilter) continue;
    if (categoryFilter && sku.category !== categoryFilter) continue;

    for (const l of sku.listings) {
      if (!includeSoldOut && l.soldOut) continue;
      if (gradeFilter && l.bestmintGrade !== gradeFilter) continue;

      items.push({
        externalSkuCode: l.externalSkuCode,
        skuSlug: sku.slug,
        skuName: sku.name,
        skuRefCode: sku.refCode,
        brand: sku.brand,
        category: sku.category,
        routePath: sku.routePath,
        retailerSlug: l.retailerSlug,
        retailerName: l.retailer.name,
        rawGrade: l.rawGrade,
        bestmintGrade: l.bestmintGrade,
        priceCents: l.priceCents,
        shippingCents: l.shippingCents,
        warrantyDays: l.warrantyDays,
        returnDays: l.returnDays,
        unitNote: l.unitNote,
        accessoriesNote: l.accessoriesNote,
        affiliateUrl: l.affiliateUrl,
        goUrl: `/go/${encodeURIComponent(l.externalSkuCode)}?src=${encodeURIComponent(sku.routePath)}`,
        soldOut: l.soldOut,
        lastSyncedAt: nowIso,
      });
    }
  }

  items.sort((a, b) => a.priceCents - b.priceCents);

  return NextResponse.json(
    {
      count: items.length,
      source: 'catalog',
      listings: items,
    },
    { status: 200 }
  );
}
