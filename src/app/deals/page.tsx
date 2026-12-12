import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ExternalLink, TrendingDown } from 'lucide-react';
import { getAllSkus } from '@/lib/catalog';
import { formatGradeLabel, formatUsdFromCents } from '@/lib/grades';

export const metadata: Metadata = {
  title: 'Best Mint Camera & Lens Deals Today (Below FMV & Deep MSRP Discounts)',
  description:
    'Daily ranked Mint & Open-Box mirrorless camera and lens deals across MPB, KEH, B&H, Adorama, and Best Buy—sorted by verified discount vs MSRP and 90-day Fair Market Value.',
};

export default function DealsPage() {
  const allSkus = getAllSkus();
  const discounted = allSkus
    .filter((s) => !s.scarcityWarning)
    .sort((a, b) => {
      const aPct = (a.msrpCents - a.bestOffer.priceCents) / a.msrpCents;
      const bPct = (b.msrpCents - b.bestOffer.priceCents) / b.msrpCents;
      return bPct - aPct;
    });

  const scarcity = allSkus.filter((s) => s.scarcityWarning);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="max-w-2xl space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Daily Price Radar
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--bm-navy)]">
          Best Verified Mint &amp; Open-Box Deals Today
        </h1>
        <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
          Ranked objectively by verified savings below retail MSRP and 90-day Fair Market Value (FMV). All offers are Mint or Mint+ with clean optics and US dealer warranties.
        </p>
      </div>

      {/* Top Discounted Mint Deals */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--bm-navy)]">
          <TrendingDown className="w-4 h-4 text-[var(--bm-green)]" />
          <h2>Deepest Verified Mint Discounts ({discounted.length})</h2>
        </div>

        <div className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden divide-y divide-[var(--bm-border)]">
          {discounted.map((s, idx) => {
            const msrpSavings = s.msrpCents - s.bestOffer.priceCents;
            const msrpPct = ((msrpSavings / s.msrpCents) * 100).toFixed(1);
            const fmvDiff = s.fmv90dCents - s.bestOffer.priceCents;
            return (
              <div
                key={s.slug}
                className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#FAFBFD] transition-colors"
              >
                <div className="flex items-center gap-4 min-w-[260px] flex-1">
                  <span className="font-mono text-xs font-bold text-[var(--bm-muted)] w-6">
                    #{idx + 1}
                  </span>
                  <Link href={s.routePath} className="shrink-0">
                    <img
                      src={s.imageUrl}
                      alt={s.name}
                      className="w-16 h-12 object-cover rounded bg-[#ECECE8]"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={s.routePath}
                        className="font-bold text-sm text-[var(--bm-navy)] hover:underline"
                      >
                        {s.name}
                      </Link>
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[var(--bm-green-bg)] text-[var(--bm-green)]">
                        -{msrpPct}% vs MSRP
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-[var(--bm-surface)] text-[var(--bm-navy)]">
                        {formatGradeLabel(s.bestOffer.bestmintGrade)}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--bm-muted)] mt-0.5">
                      {s.bestOffer.retailer.name} ({s.bestOffer.rawGrade}) · {s.bestOffer.warrantyDays}d warranty ·{' '}
                      {fmvDiff > 0
                        ? `${formatUsdFromCents(fmvDiff)} below 90d FMV`
                        : 'At 90d FMV'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono text-lg font-bold tabular-nums text-[var(--bm-navy)]">
                      {formatUsdFromCents(s.bestOffer.priceCents)}
                    </div>
                    <div className="font-mono text-xs line-through text-[var(--bm-muted)]">
                      {formatUsdFromCents(s.msrpCents)}
                    </div>
                  </div>
                  <a
                    href={`/go/${encodeURIComponent(s.bestOffer.externalSkuCode)}`}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="px-3.5 py-2 rounded text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] inline-flex items-center gap-1.5"
                  >
                    <span>Deal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Above-MSRP Scarcity Watch */}
      {scarcity.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--bm-amber)]">
            <AlertTriangle className="w-4 h-4" />
            <h2>Above-MSRP Scarcity Watch ({scarcity.length})</h2>
          </div>
          <div className="rounded-lg border border-[#F59E0B] bg-[var(--bm-amber-bg)] p-5 space-y-4">
            <p className="text-xs text-[var(--bm-navy)] leading-relaxed">
              Backordered cameras currently clearing above retail MSRP. We highlight the narrowest verified Open-Box / Mint+ spread so buyers avoid overpaying on secondary marketplaces.
            </p>
            {scarcity.map((s) => (
              <div
                key={s.slug}
                className="bg-white rounded-md border border-[#FCD34D] p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={s.imageUrl}
                    alt={s.name}
                    className="w-16 h-12 object-cover rounded bg-[#ECECE8]"
                  />
                  <div>
                    <Link
                      href={s.routePath}
                      className="font-bold text-sm text-[var(--bm-navy)] hover:underline"
                    >
                      {s.name}
                    </Link>
                    <div className="text-xs text-[var(--bm-muted)]">
                      Lowest spread: {s.bestOffer.retailer.name} ({s.bestOffer.rawGrade}) ·{' '}
                      {s.bestOffer.warrantyDays}d warranty
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono text-lg font-bold text-[var(--bm-amber)]">
                      {formatUsdFromCents(s.bestOffer.priceCents)}
                    </div>
                    <div className="font-mono text-xs text-[var(--bm-muted)]">
                      MSRP {formatUsdFromCents(s.msrpCents)}
                    </div>
                  </div>
                  <Link
                    href={s.routePath}
                    className="px-3.5 py-2 rounded text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)]"
                  >
                    Inspect Spread →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
