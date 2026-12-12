import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db, priceAlerts, skus as skusTable } from '@/db';
import { getSkuBySlug } from '@/lib/catalog';
import type { BestMintGrade } from '@/lib/grades';

export interface AlertItem {
  id: string;
  skuSlug: string;
  minGrade: BestMintGrade;
  targetPriceCents: number;
  email: string;
  createdAt: string;
}

const VALID_GRADES = new Set<BestMintGrade>(['MINT_PLUS', 'MINT', 'NEAR_MINT']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Process-scoped in-memory fallback store when DATABASE_URL is unset
const globalForAlerts = globalThis as unknown as {
  __bestmintAlerts?: AlertItem[];
};
const memoryAlerts: AlertItem[] = globalForAlerts.__bestmintAlerts ?? [];
globalForAlerts.__bestmintAlerts = memoryAlerts;

export async function GET(req: NextRequest) {
  const emailFilter = req.nextUrl.searchParams.get('email')?.trim().toLowerCase();
  const skuFilter = req.nextUrl.searchParams.get('sku')?.trim().toLowerCase();

  if (db) {
    try {
      const rows = await db
        .select({
          id: priceAlerts.id,
          skuSlug: skusTable.slug,
          minGrade: priceAlerts.minGrade,
          targetPriceCents: priceAlerts.targetPriceCents,
          email: priceAlerts.email,
          createdAt: priceAlerts.createdAt,
        })
        .from(priceAlerts)
        .innerJoin(skusTable, eq(priceAlerts.skuId, skusTable.id))
        .where(eq(priceAlerts.active, true))
        .orderBy(desc(priceAlerts.createdAt));

      const alerts: AlertItem[] = rows
        .filter((r) => {
          if (emailFilter && r.email.toLowerCase() !== emailFilter) return false;
          if (skuFilter && r.skuSlug.toLowerCase() !== skuFilter) return false;
          return true;
        })
        .map((r) => ({
          id: String(r.id),
          skuSlug: r.skuSlug,
          minGrade: r.minGrade,
          targetPriceCents: r.targetPriceCents,
          email: r.email,
          createdAt: r.createdAt.toISOString(),
        }));

      return NextResponse.json({ alerts, storage: 'postgres' }, { status: 200 });
    } catch {
      // Fallback to in-memory store if DB query fails
    }
  }

  const alerts = memoryAlerts.filter((a) => {
    if (emailFilter && a.email.toLowerCase() !== emailFilter) return false;
    if (skuFilter && a.skuSlug.toLowerCase() !== skuFilter) return false;
    return true;
  });

  return NextResponse.json({ alerts, storage: 'memory' }, { status: 200 });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const payload = body as Record<string, unknown>;
  const skuSlug =
    typeof payload.skuSlug === 'string' ? payload.skuSlug.trim() : '';
  const minGradeRaw =
    typeof payload.minGrade === 'string'
      ? payload.minGrade.trim().toUpperCase()
      : 'MINT';
  const targetPriceCents = Number(payload.targetPriceCents);
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';

  if (!skuSlug || !getSkuBySlug(skuSlug)) {
    return NextResponse.json(
      { error: 'Unknown or missing skuSlug.' },
      { status: 400 }
    );
  }

  if (!VALID_GRADES.has(minGradeRaw as BestMintGrade)) {
    return NextResponse.json(
      { error: 'Invalid minGrade. Expected MINT_PLUS, MINT, or NEAR_MINT.' },
      { status: 400 }
    );
  }
  const minGrade = minGradeRaw as BestMintGrade;

  if (!Number.isFinite(targetPriceCents) || targetPriceCents <= 0) {
    return NextResponse.json(
      { error: 'targetPriceCents must be a positive integer.' },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }

  const roundedCents = Math.round(targetPriceCents);

  if (db) {
    try {
      const [skuRow] = await db
        .select({ id: skusTable.id })
        .from(skusTable)
        .where(eq(skusTable.slug, skuSlug))
        .limit(1);

      if (skuRow) {
        const [inserted] = await db
          .insert(priceAlerts)
          .values({
            skuId: skuRow.id,
            minGrade,
            targetPriceCents: roundedCents,
            email,
            active: true,
          })
          .returning();

        const alert: AlertItem = {
          id: String(inserted.id),
          skuSlug,
          minGrade: inserted.minGrade,
          targetPriceCents: inserted.targetPriceCents,
          email: inserted.email,
          createdAt: inserted.createdAt.toISOString(),
        };

        return NextResponse.json(
          { alert, storage: 'postgres' },
          { status: 201 }
        );
      }
    } catch {
      // Fallback to in-memory store
    }
  }

  const alert: AlertItem = {
    id: `alert_${crypto.randomUUID().slice(0, 12)}`,
    skuSlug,
    minGrade,
    targetPriceCents: roundedCents,
    email,
    createdAt: new Date().toISOString(),
  };

  memoryAlerts.unshift(alert);

  return NextResponse.json({ alert, storage: 'memory' }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  let id = req.nextUrl.searchParams.get('id')?.trim() ?? '';

  if (!id) {
    try {
      const body = (await req.json()) as { id?: unknown };
      if (typeof body?.id === 'string' || typeof body?.id === 'number') {
        id = String(body.id).trim();
      }
    } catch {
      // No JSON body provided
    }
  }

  if (!id) {
    return NextResponse.json(
      { error: 'Missing alert id query parameter.' },
      { status: 400 }
    );
  }

  if (db && /^\d+$/.test(id)) {
    try {
      const numericId = Number(id);
      await db.delete(priceAlerts).where(eq(priceAlerts.id, numericId));
      return NextResponse.json({ ok: true, id, storage: 'postgres' }, { status: 200 });
    } catch {
      // Fall through to memory store
    }
  }

  const idx = memoryAlerts.findIndex((a) => a.id === id);
  if (idx !== -1) {
    memoryAlerts.splice(idx, 1);
  }

  return NextResponse.json({ ok: true, id, storage: 'memory' }, { status: 200 });
}
