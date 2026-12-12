'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ShieldCheck, SlidersHorizontal, Star } from 'lucide-react';
import type { CatalogSku } from '@/lib/catalog';
import {
  calculateLandedCents,
  formatGradeLabel,
  formatUsdFromCents,
  type BestMintGrade,
} from '@/lib/grades';

interface CatalogDirectoryViewProps {
  skus: CatalogSku[];
  heading: string;
  subheading: string;
  lockedBrand?: string;
}

type SortOption = 'discount' | 'price_asc' | 'price_desc' | 'retention';

export function CatalogDirectoryView({
  skus,
  heading,
  subheading,
  lockedBrand,
}: CatalogDirectoryViewProps) {
  const brands = useMemo(
    () => ['ALL', ...Array.from(new Set(skus.map((s) => s.brand)))],
    [skus]
  );
  const mounts = useMemo(
    () => ['ALL', ...Array.from(new Set(skus.map((s) => s.mount)))],
    [skus]
  );

  const [brand, setBrand] = useState<string>(lockedBrand ?? 'ALL');
  const [mount, setMount] = useState<string>('ALL');
  const [grade, setGrade] = useState<'ALL' | BestMintGrade>('ALL');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(8000);
  const [sortBy, setSortBy] = useState<SortOption>('discount');
  const [includeTax, setIncludeTax] = useState<boolean>(false);

  const filtered = useMemo(() => {
    const list = skus.filter((s) => {
      if (brand !== 'ALL' && s.brand !== brand) return false;
      if (mount !== 'ALL' && s.mount !== mount) return false;
      if (grade !== 'ALL') {
        const hasGrade = s.listings.some((l) => !l.soldOut && l.bestmintGrade === grade);
        if (!hasGrade) return false;
      }
      if (s.bestOffer.priceCents / 100 > maxPriceUsd) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.bestOffer.priceCents - b.bestOffer.priceCents;
      if (sortBy === 'price_desc') return b.bestOffer.priceCents - a.bestOffer.priceCents;
      if (sortBy === 'retention') return b.retentionPct - a.retentionPct;
      const aDisc = (a.msrpCents - a.bestOffer.priceCents) / a.msrpCents;
      const bDisc = (b.msrpCents - b.bestOffer.priceCents) / b.msrpCents;
      return bDisc - aDisc;
    });
  }, [skus, brand, mount, grade, maxPriceUsd, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--bm-border)] pb-5">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
            Verified Directory
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--bm-navy)] mt-1">
            {heading}
          </h1>
          <p className="text-xs text-[var(--bm-muted)] mt-1.5 leading-relaxed">
            {subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeTax}
              onChange={(e) => setIncludeTax(e.target.checked)}
              className="accent-[#141D2B]"
            />
            <span>+8.25% Tax</span>
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort listings"
            className="px-3 py-1.5 rounded-md border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] font-medium outline-none"
          >
            <option value="discount">Sort: Biggest % Off MSRP</option>
            <option value="price_asc">Sort: Price Low → High</option>
            <option value="price_desc">Sort: Price High → Low</option>
            <option value="retention">Sort: Highest Retention %</option>
          </select>
        </div>
      </div>

      {/* Chrono24-Style Sidebar + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 rounded-lg border border-[var(--bm-border)] bg-[var(--bm-surface)] p-4 space-y-5 text-xs">
          <div className="flex items-center justify-between font-bold text-[var(--bm-navy)] pb-2 border-b border-[var(--bm-border)]">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--bm-gold)]" />
              Filters
            </span>
            <button
              type="button"
              onClick={() => {
                if (!lockedBrand) setBrand('ALL');
                setMount('ALL');
                setGrade('ALL');
                setMaxPriceUsd(8000);
              }}
              className="text-xs font-medium underline text-[var(--bm-gold)] cursor-pointer"
            >
              Reset
            </button>
          </div>

          {!lockedBrand && (
            <div className="space-y-2">
              <div className="font-semibold text-[var(--bm-navy)]">Brand</div>
              <div className="flex flex-wrap gap-1.5">
                {brands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      brand === b
                        ? 'bg-[var(--bm-navy)] border-[var(--bm-navy)] text-white font-medium'
                        : 'bg-white border-[var(--bm-border)] text-[var(--bm-navy)] hover:border-[var(--bm-navy)]'
                    }`}
                  >
                    {b === 'ALL' ? 'All' : b}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="font-semibold text-[var(--bm-navy)]">Lens Mount</div>
            <select
              value={mount}
              onChange={(e) => setMount(e.target.value)}
              className="w-full px-2.5 py-2 rounded border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] outline-none"
            >
              {mounts.map((m) => (
                <option key={m} value={m}>
                  {m === 'ALL' ? 'All Mounts' : m}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-[var(--bm-navy)]">BestMint Condition Tier</div>
            <div className="space-y-1.5">
              {(['ALL', 'MINT_PLUS', 'MINT', 'NEAR_MINT'] as const).map((t) => (
                <label key={t} className="flex items-center gap-2 cursor-pointer text-[var(--bm-navy)]">
                  <input
                    type="radio"
                    name="grade-filter"
                    checked={grade === t}
                    onChange={() => setGrade(t)}
                    className="accent-[#141D2B]"
                  />
                  <span>{t === 'ALL' ? 'All Verified Tiers' : formatGradeLabel(t)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-semibold text-[var(--bm-navy)]">
              <span>Max Mint Price</span>
              <span className="font-mono">${maxPriceUsd.toLocaleString('en-US')}</span>
            </div>
            <input
              type="range"
              min={1200}
              max={8000}
              step={200}
              value={maxPriceUsd}
              onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
              className="w-full accent-[#141D2B]"
            />
            <div className="flex justify-between font-mono text-[var(--bm-muted)]">
              <span>$1,200</span>
              <span>$8,000+</span>
            </div>
          </div>
        </aside>

        {/* Right Results */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--bm-muted)]">
            <span>
              Showing <strong className="text-[var(--bm-navy)]">{filtered.length}</strong> verified models
            </span>
            <Link href="/compare" className="font-semibold underline text-[var(--bm-navy)]">
              Compare Models Side-by-Side →
            </Link>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-lg border border-[var(--bm-border)] bg-white p-10 text-center text-xs text-[var(--bm-muted)]">
              No models match your current filter selection. Try raising the max price or resetting filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((s) => {
                const bestPrice = calculateLandedCents(
                  s.bestOffer.priceCents,
                  s.bestOffer.shippingCents,
                  includeTax
                );
                const savings = s.msrpCents - s.bestOffer.priceCents;

                return (
                  <Link
                    key={s.slug}
                    href={s.routePath}
                    className="group bg-white rounded-lg border border-[var(--bm-border)] overflow-hidden hover:shadow-md hover:border-[#C7CDD8] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative bg-[#ECECE8] overflow-hidden">
                        <img
                          src={s.imageUrl}
                          alt={s.name}
                          className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-xs font-semibold bg-white/95 ${
                            s.bestOffer.bestmintGrade === 'MINT_PLUS'
                              ? 'text-[var(--bm-green)]'
                              : 'text-[var(--bm-navy)]'
                          }`}
                        >
                          {formatGradeLabel(s.bestOffer.bestmintGrade)}
                        </span>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-[var(--bm-muted)]">
                          <span className="font-mono">{s.refCode}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-semibold ${
                              s.scarcityWarning
                                ? 'bg-[var(--bm-amber-bg)] text-[var(--bm-amber)]'
                                : 'bg-[var(--bm-green-bg)] text-[var(--bm-green)]'
                            }`}
                          >
                            {s.priceRating}
                          </span>
                        </div>
                        <h2 className="text-sm font-bold text-[var(--bm-navy)] group-hover:underline">
                          {s.name}
                        </h2>
                        <p className="text-xs text-[var(--bm-muted)] line-clamp-1">{s.mount}</p>

                        <div className="pt-2 flex items-baseline justify-between">
                          <div>
                            <div className="font-mono text-lg font-bold tabular-nums text-[var(--bm-navy)]">
                              {formatUsdFromCents(bestPrice)}
                            </div>
                            <div className="text-xs text-[var(--bm-muted)]">
                              {savings > 0
                                ? `-${((savings / s.msrpCents) * 100).toFixed(0)}% vs MSRP`
                                : 'Above MSRP'}
                            </div>
                          </div>
                          <div className="text-right text-xs text-[var(--bm-muted)]">
                            <div className="font-mono font-semibold text-[var(--bm-navy)]">
                              {s.retentionPct}% ret.
                            </div>
                            <div>{s.activeOfferCount} offers</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-2.5 border-t border-[var(--bm-border)] bg-[var(--bm-surface)] flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--bm-navy)]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[var(--bm-gold)]" />
                        {s.bestOffer.retailer.name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--bm-gold)]">
                        <Star className="w-3 h-3 fill-current" />
                        {s.bestOffer.retailer.trustRating}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
