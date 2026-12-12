import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Valuation & Grading Methodology',
  description:
    'How BestMint calculates 90-day Fair Market Value (FMV), Instant Trade-In Floors, Value Retention %, and filters out defective camera & lens listings.',
};

export default function MethodologyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Index Documentation
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--bm-navy)]">
          BestMint Valuation &amp; Optics-First Methodology
        </h1>
        <p className="text-sm text-[var(--bm-muted)] leading-relaxed">
          BestMint is an independent North American price index focused exclusively on Mint, Like-New, and Open-Box mirrorless camera bodies and lenses.
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-[#334155]">
        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            1. Optics-First Listing Eligibility
          </h2>
          <p>
            Before any listing enters our price index, automated parsers inspect dealer condition codes and unit notes. Any listing referencing fungus, haze, element separation, sensor scratches, cracked LCDs, or &ldquo;for parts / as-is&rdquo; status is rejected prior to indexing.
          </p>
        </section>

        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            2. 90-Day Fair Market Value (FMV) &amp; Price Evaluation Gauge
          </h2>
          <p>
            Every model&apos;s 90-day FMV is computed from rolling daily snapshots of verified Mint and Mint+ offers across our six indexed North American dealers. Listings priced meaningfully below 90-day FMV earn a <strong>Great Deal</strong> or <strong>Good Price</strong> indicator, while backordered models trading over manufacturer MSRP (such as the Fujifilm X100VI) display an explicit <strong>Above-MSRP Scarcity Advisory</strong>.
          </p>
        </section>

        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            3. Instant Trade-In Floor &amp; Value Retention
          </h2>
          <p>
            To help buyers evaluate true net cost of ownership, each SKU dossier tracks an Instant Trade-In Floor benchmarked against automated US dealer buyback quotes (MPB/KEH), alongside a 90-day Value Retention percentage relative to US retail MSRP.
          </p>
        </section>

        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            4. Sold-Out Record Integrity
          </h2>
          <p>
            When a low-priced Mint unit sells out, BestMint retains it temporarily as a struck-through recent sale reference alongside the next lowest verified in-stock unit, ensuring transparent price history without dead links or empty tables.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/guides/condition-crosswalk"
          className="px-4 py-2.5 rounded-md text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] transition-colors"
        >
          View Condition Crosswalk
        </Link>
        <Link
          href="/disclosure"
          className="px-4 py-2.5 rounded-md border border-[var(--bm-border)] text-xs font-semibold text-[var(--bm-navy)] hover:bg-[var(--bm-surface)] transition-colors"
        >
          FTC Affiliate Disclosure
        </Link>
      </div>
    </div>
  );
}
