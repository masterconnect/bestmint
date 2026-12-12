import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, CheckSquare, Scale, ShieldCheck } from 'lucide-react';
import { getAllSkus } from '@/lib/catalog';
import { formatUsdFromCents } from '@/lib/grades';

export const metadata: Metadata = {
  title: 'Pre-Owned & Open-Box Mirrorless Camera Buying Guides',
  description:
    'Independent buying guides for North American camera buyers: Condition Grade Crosswalk, MPB vs KEH vs B&H Used, 5-Point Inspection Protocol, and Best Mint Cameras Under $2,000.',
};

export default function GuidesHubPage() {
  const under2k = getAllSkus()
    .filter((s) => s.category === 'BODY' && s.bestOffer.priceCents <= 200000)
    .sort((a, b) => a.bestOffer.priceCents - b.bestOffer.priceCents);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="max-w-2xl space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Buyer&apos;s Guides &amp; Research
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--bm-navy)]">
          Mint &amp; Open-Box Camera Buying Guides
        </h1>
        <p className="text-sm text-[var(--bm-muted)] leading-relaxed">
          Practical, optics-first playbooks for buying high-ticket mirrorless cameras and lenses on the North American secondary market without overpaying or inheriting hidden defects.
        </p>
      </div>

      {/* Featured Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/guides/condition-crosswalk"
          className="rounded-lg border border-[var(--bm-border)] bg-white p-6 hover:border-[var(--bm-navy)] transition-colors space-y-3"
        >
          <div className="w-9 h-9 rounded-md bg-[var(--bm-gold-bg)] text-[var(--bm-gold)] flex items-center justify-center">
            <Scale className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            BestMint Camera Condition Grade Crosswalk →
          </h2>
          <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
            Side-by-side translation of MPB (Like New / Excellent / Good), KEH (LN / LN- / EX+), B&amp;H (10 / 9+ / 9), Adorama (D / E+ / E), Best Buy Open-Box, and eBay Top Rated Plus.
          </p>
        </Link>

        <Link
          href="/methodology"
          className="rounded-lg border border-[var(--bm-border)] bg-white p-6 hover:border-[var(--bm-navy)] transition-colors space-y-3"
        >
          <div className="w-9 h-9 rounded-md bg-[var(--bm-green-bg)] text-[var(--bm-green)] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            How 90-Day FMV &amp; Trade-In Floors Work →
          </h2>
          <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
            Understand how BestMint calculates rolling dealer fair market value, spots above-MSRP scarcity bubbles, and benchmarks instant buyback liquidity.
          </p>
        </Link>

        <div className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-3">
          <div className="w-9 h-9 rounded-md bg-[var(--bm-surface)] text-[var(--bm-navy)] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            MPB vs. KEH vs. B&amp;H Used: Which Dealer Wins?
          </h2>
          <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
            <strong>MPB</strong> leads on individual unit photography, shutter counts, and 180-day warranties. <strong>KEH</strong> is famously conservative on LN- / EX+ optics grading with 21-day returns. <strong>B&amp;H &amp; Adorama</strong> offer 30-day return windows, while <strong>Best Buy Open-Box Excellent</strong> preserves the full 365-day manufacturer warranty.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-3">
          <div className="w-9 h-9 rounded-md bg-[var(--bm-surface)] text-[var(--bm-navy)] flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            Universal 5-Point Delivery Inspection
          </h2>
          <ul className="text-xs text-[var(--bm-muted)] space-y-1.5 list-disc pl-4">
            <li>Verify mechanical shutter count via raw EXIF on day one.</li>
            <li>Shoot a uniform white wall at f/16 to inspect for sensor dust or hot pixels.</li>
            <li>Shine an oblique LED through both lens elements for haze, fungus, or separation.</li>
            <li>Confirm US-region serial prefix and genuine OEM battery/charger.</li>
            <li>Test all card doors, USB-C ports, IBIS lock, and articulating LCD hinges inside the return window.</li>
          </ul>
        </div>
      </div>

      {/* Live Guide Table: Best Mint Cameras Under $2,000 */}
      <section className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--bm-border)] bg-[var(--bm-surface)]">
          <h2 className="text-sm font-bold text-[var(--bm-navy)]">
            Live Shortlist: Best Verified Mint Mirrorless Cameras Under $2,000
          </h2>
        </div>
        <div className="divide-y divide-[var(--bm-border)]">
          {under2k.map((s) => (
            <div
              key={s.slug}
              className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#FAFBFD]"
            >
              <div className="flex items-center gap-3">
                <img
                  src={s.imageUrl}
                  alt={s.name}
                  className="w-14 h-10 object-cover rounded bg-[#ECECE8]"
                />
                <div>
                  <Link
                    href={s.routePath}
                    className="font-bold text-sm text-[var(--bm-navy)] hover:underline"
                  >
                    {s.name}
                  </Link>
                  <div className="text-xs text-[var(--bm-muted)]">{s.subtitle}</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-[var(--bm-navy)]">
                    {formatUsdFromCents(s.bestOffer.priceCents)}
                  </div>
                  <div className="text-xs text-[var(--bm-muted)]">
                    {s.bestOffer.retailer.name}
                  </div>
                </div>
                <Link
                  href={s.routePath}
                  className="px-3 py-1.5 rounded border border-[var(--bm-navy)] text-xs font-semibold text-[var(--bm-navy)] hover:bg-[var(--bm-surface)]"
                >
                  Dossier →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
