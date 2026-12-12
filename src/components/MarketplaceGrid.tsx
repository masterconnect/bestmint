'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import { Heart, ShieldCheck, Star } from 'lucide-react';
import type { CatalogSku } from '@/lib/catalog';
import {
  calculateLandedCents,
  formatGradeLabel,
  formatUsdFromCents,
} from '@/lib/grades';

interface MarketplaceGridProps {
  skus: CatalogSku[];
}

const BRANDS = ['ALL', 'Sony', 'Fujifilm', 'Canon', 'Nikon', 'Leica'] as const;

export function MarketplaceGrid({ skus }: MarketplaceGridProps) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [selectedBrand, setSelectedBrand] = useState<(typeof BRANDS)[number]>('ALL');
  const [category, setCategory] = useState<'ALL' | 'BODY' | 'LENS'>('ALL');
  const [includeTax, setIncludeTax] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState<string[]>(['sony-a7-iv']);

  const filtered = useMemo(() => {
    const q = initialQuery.trim().toLowerCase();
    return skus.filter((s) => {
      if (selectedBrand !== 'ALL' && s.brand !== selectedBrand) return false;
      if (category !== 'ALL' && s.category !== category) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.brand.toLowerCase().includes(q) ||
          s.refCode.toLowerCase().includes(q) ||
          s.mount.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [skus, selectedBrand, category, initialQuery]);

  function toggleSaved(slug: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  return (
    <div className="space-y-8">
      {/* Popular Brands Strip (Chrono24 Iconic Brand Row) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold tracking-tight text-[var(--bm-navy)]">
            Popular Camera &amp; Lens Brands
          </h2>
          {selectedBrand !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedBrand('ALL')}
              className="text-xs font-medium underline text-[var(--bm-gold)] cursor-pointer"
            >
              Show all brands
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {BRANDS.map((b) => {
            const active = selectedBrand === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBrand(b)}
                className={`py-3 px-4 rounded-md border text-center text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--bm-navy)] border-[var(--bm-navy)] text-white'
                    : 'bg-white border-[var(--bm-border)] text-[var(--bm-navy)] hover:border-[var(--bm-navy)]'
                }`}
              >
                {b === 'ALL' ? 'All Brands' : b}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Bar + Marketplace Listing Grid */}
      <section id="marketplace-grid" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--bm-navy)]">
              Verified Mint &amp; Open-Box Deals
            </h2>
            <p className="text-xs text-[var(--bm-muted)] mt-0.5">
              {initialQuery
                ? `Showing results for "${initialQuery}" · `
                : ''}
              Click any model to inspect its Fair Market Price Gauge and compare all US dealers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center rounded-full border border-[var(--bm-border)] p-0.5 bg-[var(--bm-surface)]">
              {(['ALL', 'BODY', 'LENS'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[var(--bm-navy)] text-white'
                      : 'text-[var(--bm-muted)] hover:text-[var(--bm-navy)]'
                  }`}
                >
                  {cat === 'ALL' ? 'All Gear' : cat === 'BODY' ? 'Bodies' : 'Lenses'}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeTax}
                onChange={(e) => setIncludeTax(e.target.checked)}
                className="accent-[#141D2B]"
              />
              <span>Est. +8.25% Tax</span>
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-[var(--bm-border)] bg-[var(--bm-surface)] p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--bm-navy)]">
              No matching Mint cameras or lenses found.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedBrand('ALL');
                setCategory('ALL');
              }}
              className="text-xs font-semibold underline text-[var(--bm-gold)] cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((s) => {
              const bestPrice = calculateLandedCents(
                s.bestOffer.priceCents,
                s.bestOffer.shippingCents,
                includeTax
              );
              const fmvPrice = calculateLandedCents(s.fmv90dCents, 0, includeTax);
              const msrpDiffCents = s.msrpCents - s.bestOffer.priceCents;
              const isSaved = savedSlugs.includes(s.slug);

              return (
                <Link
                  key={s.slug}
                  href={s.routePath}
                  className="group bg-white rounded-lg border border-[var(--bm-border)] overflow-hidden transition-all hover:shadow-md hover:border-[#C7CDD8] flex flex-col justify-between"
                >
                  <div>
                    {/* Studio Photo Container */}
                    <div className="relative bg-[#ECECE8] overflow-hidden">
                      <img
                        src={s.imageUrl}
                        alt={`${s.name} mint condition studio photograph`}
                        className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 rounded text-xs font-semibold bg-white/95 ${
                          s.bestOffer.bestmintGrade === 'MINT_PLUS'
                            ? 'text-[var(--bm-green)]'
                            : 'text-[var(--bm-navy)]'
                        }`}
                      >
                        {formatGradeLabel(s.bestOffer.bestmintGrade)} · {s.bestOffer.rawGrade}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleSaved(s.slug, e)}
                        aria-label={`Save ${s.name} to watchlist`}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center hover:bg-white cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isSaved
                              ? 'fill-[#DC2626] text-[#DC2626]'
                              : 'text-[var(--bm-muted)]'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-[var(--bm-muted)]">
                        <span>
                          {s.brand} · <span className="font-mono">{s.refCode}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            s.scarcityWarning
                              ? 'bg-[var(--bm-amber-bg)] text-[var(--bm-amber)]'
                              : 'bg-[var(--bm-green-bg)] text-[var(--bm-green)]'
                          }`}
                        >
                          {s.priceRating}
                        </span>
                      </div>

                      <h3 className="text-base font-bold leading-snug text-[var(--bm-navy)] group-hover:underline">
                        {s.name}
                      </h3>
                      <p className="text-xs text-[var(--bm-muted)] line-clamp-1">
                        {s.subtitle}
                      </p>

                      <div className="pt-2 flex items-baseline justify-between gap-2">
                        <div>
                          <div className="font-mono text-xl font-bold tabular-nums text-[var(--bm-navy)]">
                            {formatUsdFromCents(bestPrice)}
                          </div>
                          <div className="text-xs text-[var(--bm-muted)]">
                            {msrpDiffCents > 0
                              ? `Save ${formatUsdFromCents(msrpDiffCents)} vs MSRP`
                              : `+${formatUsdFromCents(Math.abs(msrpDiffCents))} above MSRP`}
                          </div>
                        </div>
                        <div className="text-right text-xs text-[var(--bm-muted)]">
                          <div>
                            90d FMV:{' '}
                            <span className="font-mono font-semibold text-[var(--bm-navy)]">
                              {formatUsdFromCents(fmvPrice)}
                            </span>
                          </div>
                          <div>{s.activeOfferCount} verified offers</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dealer Trust Footer */}
                  <div className="px-4 py-3 border-t border-[var(--bm-border)] bg-[var(--bm-surface)] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--bm-navy)]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[var(--bm-gold)]" />
                      <span>{s.bestOffer.retailer.name}</span>
                      <span className="inline-flex items-center gap-0.5 text-[var(--bm-gold)]">
                        <Star className="w-3 h-3 fill-current" />
                        {s.bestOffer.retailer.trustRating}
                      </span>
                    </div>
                    <span className="text-[var(--bm-muted)]">
                      {s.bestOffer.warrantyDays}d Warranty
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
