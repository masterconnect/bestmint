import Link from 'next/link';
import { Suspense } from 'react';
import { getAllSkus, getMintPulseIndexes } from '@/lib/catalog';
import { MarketplaceGrid } from '@/components/MarketplaceGrid';

export default function HomePage() {
  const skus = getAllSkus();
  const indexes = getMintPulseIndexes();

  return (
    <div>
      {/* Chrono24-Style Luxury Hero Banner */}
      <section className="relative overflow-hidden bg-[#10141B]">
        <img
          src="/images/hero-banner.jpg"
          alt="Mint condition Leica Q3 and Fujifilm rangefinder cameras"
          className="w-full h-[340px] sm:h-[400px] object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E131C]/95 via-[#0E131C]/72 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-xl space-y-4">
              <div
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded text-xs font-medium"
                style={{
                  background: 'rgba(182, 138, 69, 0.2)',
                  color: '#E7C88F',
                  border: '1px solid rgba(182, 138, 69, 0.35)',
                }}
              >
                North America Mint &amp; Open-Box Camera Price Index
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.025em] leading-[1.1]">
                Find your next Mint camera at the real market price.
              </h1>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Compare verified Mint &amp; Open-Box mirrorless bodies and lenses across MPB, KEH, B&amp;H, Adorama, and Best Buy — with standardized optics-first grading and 90-day price history.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#marketplace-grid"
                  className="px-5 py-2.5 rounded font-semibold text-xs text-white bg-[var(--bm-gold)] hover:opacity-95 transition-opacity"
                >
                  Browse Verified Listings
                </a>
                <Link
                  href="/index"
                  className="px-5 py-2.5 rounded font-semibold text-xs text-white border border-white/30 hover:bg-white/10 transition-colors"
                >
                  Explore MintPulse Index →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ChronoPulse-Style Live Brand Market Ticker */}
      <section className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 overflow-x-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-muted)] shrink-0">
            MintPulse 90d:
          </span>
          {indexes.map((b) => (
            <Link
              key={b.id}
              href="/index"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[var(--bm-border)] text-xs shrink-0 hover:border-[var(--bm-navy)] transition-colors"
            >
              <span className="font-medium text-[var(--bm-navy)]">{b.name}</span>
              <span
                className={`font-mono font-semibold ${
                  b.positive ? 'text-[var(--bm-green)]' : 'text-[var(--bm-amber)]'
                }`}
              >
                {b.deltaLabel}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Main Marketplace Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <Suspense fallback={<div className="py-12 text-center text-xs text-[var(--bm-muted)]">Loading verified Mint listings...</div>}>
          <MarketplaceGrid skus={skus} />
        </Suspense>
      </div>

      {/* Chrono24-Style 4-Step Buyer Confidence Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="rounded-lg border border-[var(--bm-border)] bg-[var(--bm-surface)] p-6 sm:p-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
              BestMint Buyer Confidence
            </div>
            <h2 className="text-2xl font-bold mt-1 tracking-tight text-[var(--bm-navy)]">
              The Safest Way to Buy Pre-Owned &amp; Open-Box Mirrorless Gear
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              [
                '01',
                'Standardized Optics Grading',
                'We translate MPB, KEH, B&H, Adorama, and Best Buy condition labels into 3 clean optics-first tiers.',
              ],
              [
                '02',
                'Fair Market Price Gauge',
                'Instantly see whether a listing is a Great Deal, Fair Value, or above-MSRP scarcity before clicking.',
              ],
              [
                '03',
                'Verified Dealer Warranties',
                'Every indexed offer comes from an established US dealer with 90–365 day warranty & 14–30 day returns.',
              ],
              [
                '04',
                'Instant Trade-In Floor',
                'Know your exact downside liquidity against instant MPB/KEH buyback quotes before you buy.',
              ],
            ].map(([num, title, desc]) => (
              <div
                key={num}
                className="bg-white rounded-md border border-[var(--bm-border)] p-4 space-y-2"
              >
                <div className="font-mono text-xs font-bold text-[var(--bm-gold)]">{num}</div>
                <div className="text-sm font-bold text-[var(--bm-navy)]">{title}</div>
                <p className="text-xs leading-relaxed text-[var(--bm-muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
