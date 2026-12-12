import type { Metadata } from 'next';
import Link from 'next/link';
import { GRADE_CROSSWALK, RETAILER_POLICIES } from '@/lib/grades';
import { buildCrosswalkWebAppJsonLd } from '@/lib/jsonld';

export const metadata: Metadata = {
  title: 'Camera Condition Grade Crosswalk (MPB vs KEH vs B&H vs Adorama vs Best Buy)',
  description:
    'Translate conflicting US used camera dealer condition scales—MPB Like New, KEH LN/LN-, B&H 10/9+, Adorama D/E+, and Best Buy Open-Box—into three standardized optics-first BestMint tiers.',
};

export default function ConditionCrosswalkPage() {
  const jsonLd = buildCrosswalkWebAppJsonLd();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-3xl space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Grading Transparency Guide
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--bm-navy)]">
          BestMint Camera Condition Grade Crosswalk
        </h1>
        <p className="text-sm text-[var(--bm-muted)] leading-relaxed">
          Every US camera retailer uses a different grading vocabulary. BestMint translates all six major dealer scales into three optics-first tiers—and rejects listings with fungus, haze, sensor scratches, or parts-only notes prior to indexing.
        </p>
      </div>

      {/* Main Crosswalk Matrix */}
      <section className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--bm-border)] bg-[var(--bm-surface)]">
          <h2 className="text-sm font-bold text-[var(--bm-navy)]">
            Dealer Condition Scale Equivalence Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[720px]">
            <thead>
              <tr className="border-b border-[var(--bm-border)] text-[var(--bm-muted)]">
                <th className="p-3.5 font-semibold">BestMint Tier</th>
                <th className="p-3.5 font-semibold">MPB</th>
                <th className="p-3.5 font-semibold">KEH</th>
                <th className="p-3.5 font-semibold">B&amp;H Used</th>
                <th className="p-3.5 font-semibold">Adorama</th>
                <th className="p-3.5 font-semibold">Best Buy Open-Box</th>
                <th className="p-3.5 font-semibold">eBay Top Rated Plus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bm-border)]">
              {GRADE_CROSSWALK.map((tier) => (
                <tr key={tier.grade}>
                  <td className="p-3.5 max-w-xs">
                    <div
                      className={`font-bold text-sm ${
                        tier.grade === 'MINT_PLUS'
                          ? 'text-[var(--bm-green)]'
                          : 'text-[var(--bm-navy)]'
                      }`}
                    >
                      {tier.label}
                    </div>
                    <p className="text-[var(--bm-muted)] mt-0.5 leading-relaxed">
                      {tier.meaning}
                    </p>
                  </td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.mpb}</td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.keh}</td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.bh}</td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.adorama}</td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.bestbuy}</td>
                  <td className="p-3.5 font-mono font-medium">{tier.dealerMap.ebay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Warranty & Return Windows */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-[var(--bm-navy)]">
          Dealer Warranty &amp; Return Window Comparison
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {RETAILER_POLICIES.map((r) => (
            <div
              key={r.slug}
              className="rounded-lg border border-[var(--bm-border)] bg-white p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[var(--bm-navy)]">{r.name}</span>
                <span className="text-xs font-semibold text-[var(--bm-gold)]">★ {r.rating}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--bm-border)] text-xs">
                <div>
                  <div className="text-[var(--bm-muted)]">Warranty</div>
                  <div className="font-mono font-semibold text-[var(--bm-navy)] mt-0.5">
                    {r.warranty}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--bm-muted)]">Return Window</div>
                  <div className="font-mono font-semibold text-[var(--bm-navy)] mt-0.5">
                    {r.returns}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="pt-2">
        <Link
          href="/"
          className="inline-block px-5 py-2.5 rounded-md text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] transition-colors"
        >
          Browse Verified Mint Listings →
        </Link>
      </div>
    </div>
  );
}
