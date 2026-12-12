import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import {
  db,
  listings as listingsTable,
  outboundClicks,
} from '@/db';
import { getAllSkus } from '@/lib/catalog';

function buildAffiliateRedirectUrl(
  baseUrl: string,
  externalSkuCode: string,
  sourceRoute: string
): string {
  try {
    const url = new URL(baseUrl);
    const sanitizedSrc = sourceRoute.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 64);
    const subid = `bm_${externalSkuCode}_${sanitizedSrc || 'direct'}`.slice(0, 120);
    url.searchParams.set('subid', subid);
    return url.toString();
  } catch {
    const sep = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${sep}subid=${encodeURIComponent(`bm_${externalSkuCode}`)}`;
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const externalSkuCode = decodeURIComponent(code).trim();
  const sourceRoute =
    req.nextUrl.searchParams.get('src')?.trim() ||
    req.headers.get('referer') ||
    '/';

  if (!externalSkuCode) {
    return NextResponse.json(
      { error: 'Missing listing code' },
      { status: 400 }
    );
  }

  // 1. Check PostgreSQL first when configured
  if (db) {
    try {
      const [row] = await db
        .select({
          id: listingsTable.id,
          skuId: listingsTable.skuId,
          retailerId: listingsTable.retailerId,
          externalSkuCode: listingsTable.externalSkuCode,
          affiliateUrl: listingsTable.affiliateUrl,
        })
        .from(listingsTable)
        .where(eq(listingsTable.externalSkuCode, externalSkuCode))
        .limit(1);

      if (row) {
        // Log outbound attribution click (non-blocking failure)
        await db
          .insert(outboundClicks)
          .values({
            listingId: row.id,
            skuId: row.skuId,
            retailerId: row.retailerId,
            sourceRoute: sourceRoute.slice(0, 255),
          })
          .catch(() => {});

        const redirectUrl = buildAffiliateRedirectUrl(
          row.affiliateUrl,
          row.externalSkuCode,
          sourceRoute
        );
        return NextResponse.redirect(redirectUrl, 302);
      }
    } catch {
      // Fall through to catalog lookup
    }
  }

  // 2. Fallback to enriched seed catalog
  for (const sku of getAllSkus()) {
    const match = sku.listings.find(
      (l) => l.externalSkuCode.toLowerCase() === externalSkuCode.toLowerCase()
    );
    if (match) {
      const redirectUrl = buildAffiliateRedirectUrl(
        match.affiliateUrl,
        match.externalSkuCode,
        sourceRoute
      );
      return NextResponse.redirect(redirectUrl, 302);
    }
  }

  return NextResponse.json(
    { error: 'Listing not found', code: externalSkuCode },
    { status: 404 }
  );
}
