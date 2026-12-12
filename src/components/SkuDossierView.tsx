'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bell, CheckCircle2, ExternalLink, ShieldCheck, Star } from 'lucide-react';
import type { CatalogSku } from '@/lib/catalog';
import {
  GRADE_CROSSWALK,
  calculateLandedCents,
  formatGradeLabel,
  formatUsdFromCents,
  type BestMintGrade,
} from '@/lib/grades';
import { PriceHistoryChart } from './PriceHistoryChart';

interface SkuDossierViewProps {
  sku: CatalogSku;
}

export function SkuDossierView({ sku }: SkuDossierViewProps) {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | BestMintGrade>('ALL');
  const [includeTax, setIncludeTax] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'checklist' | 'crosswalk' | 'faqs'>('specs');
  const [alertEmail, setAlertEmail] = useState('');
  const [alertSubmitted, setAlertSubmitted] = useState(false);
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);

  const filteredListings =
    gradeFilter === 'ALL'
      ? sku.listings
      : sku.listings.filter((l) => l.bestmintGrade === gradeFilter);

  const bestPrice = calculateLandedCents(
    sku.bestOffer.priceCents,
    sku.bestOffer.shippingCents,
    includeTax
  );
  const msrpLanded = calculateLandedCents(sku.msrpCents, 0, includeTax);
  const fmvLanded = calculateLandedCents(sku.fmv90dCents, 0, includeTax);
  const savingsCents = sku.msrpCents - sku.bestOffer.priceCents;
  const targetDropCents = Math.max(10000, sku.bestOffer.priceCents - 5000);

  async function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = alertEmail.trim();
    if (!trimmedEmail || alertSubmitting) return;

    setAlertSubmitting(true);
    setAlertError(null);

    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skuSlug: sku.slug,
          minGrade: 'MINT',
          targetPriceCents: targetDropCents,
          email: trimmedEmail,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setAlertError(data?.error ?? 'Could not save price drop alert. Please try again.');
        return;
      }

      setAlertSubmitted(true);
      setAlertEmail('');
    } catch {
      setAlertError('Network error while saving price drop alert. Please try again.');
    } finally {
      setAlertSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-10">
      {/* Breadcrumbs + Tax Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--bm-muted)]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <span>/</span>
          <Link href={sku.category === 'BODY' ? '/cameras' : '/lenses'} className="hover:underline">
            {sku.category === 'BODY' ? 'Mirrorless Cameras' : 'Mirrorless Lenses'}
          </Link>
          <span>/</span>
          <span>{sku.brand}</span>
          <span>/</span>
          <span className="font-semibold text-[var(--bm-navy)]">{sku.name}</span>
        </nav>

        <label className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeTax}
            onChange={(e) => setIncludeTax(e.target.checked)}
            className="accent-[#141D2B]"
          />
          <span>Include Est. +8.25% US Tax</span>
        </label>
      </div>

      {/* SPLIT 12-COL CHRONO24 PRODUCT HERO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Studio Gallery + Verified Optics Strip */}
        <div className="lg:col-span-7 space-y-4">
          <figure className="rounded-lg border border-[var(--bm-border)] overflow-hidden bg-[#ECECE8]">
            <img
              src={sku.imageUrl}
              alt={`${sku.name} verified mint condition studio view`}
              className="w-full aspect-[4/3] object-cover block"
            />
            <figcaption className="flex items-center justify-between px-4 py-2.5 bg-white border-t border-[var(--bm-border)] font-mono text-xs text-[var(--bm-muted)]">
              <span>
                {sku.catalogNo} · REF. {sku.refCode} ({sku.mount})
              </span>
              <span>OPTICS-FIRST VERIFIED</span>
            </figcaption>
          </figure>

          <div className="rounded-lg border border-[var(--bm-border)] bg-[var(--bm-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--bm-gold-bg)] text-[var(--bm-gold)] border border-[var(--bm-gold)]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--bm-navy)]">
                  BestMint Optics-First Standardized Grading
                </div>
                <div className="text-xs text-[var(--bm-muted)]">
                  Listings with fungus, haze, sensor scratches, or parts-only notes are rejected automatically.
                </div>
              </div>
            </div>
            <Link
              href="/guides/condition-crosswalk"
              className="text-xs font-semibold underline text-[var(--bm-navy)]"
            >
              Grade Crosswalk →
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Chrono24 Buy & Fair Market Price Box */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[var(--bm-border)] bg-white p-5 sm:p-6 space-y-5 shadow-sm">
            <div>
              <div className="flex items-center justify-between text-xs text-[var(--bm-muted)]">
                <span>
                  {sku.brand} · Ref. <span className="font-mono">{sku.refCode}</span>
                </span>
                <span
                  className={`font-semibold ${
                    sku.scarcityWarning
                      ? 'text-[var(--bm-amber)]'
                      : 'text-[var(--bm-green)]'
                  }`}
                >
                  {sku.priceRating}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--bm-navy)] mt-1">
                {sku.name}
              </h1>
              <p className="text-xs text-[var(--bm-muted)] mt-1">
                {sku.subtitle} — Verified Mint &amp; Open-Box Price Index
              </p>
            </div>

            {/* Headline Price */}
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-3xl font-bold tabular-nums text-[var(--bm-navy)]">
                  {formatUsdFromCents(bestPrice)}
                </span>
                <span className="font-mono text-sm line-through text-[var(--bm-muted)]">
                  {formatUsdFromCents(msrpLanded)}
                </span>
              </div>
              <div className="text-xs mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`font-semibold ${
                    sku.scarcityWarning
                      ? 'text-[var(--bm-amber)]'
                      : 'text-[var(--bm-green)]'
                  }`}
                >
                  {savingsCents > 0
                    ? `Save ${formatUsdFromCents(savingsCents)} (${((savingsCents / sku.msrpCents) * 100).toFixed(1)}% off MSRP)`
                    : `+${formatUsdFromCents(Math.abs(savingsCents))} above MSRP (Scarcity)`}
                </span>
                <span className="text-[var(--bm-muted)]">· Free insured US shipping</span>
              </div>
            </div>

            {/* CHRONO24 FAIR MARKET PRICE GAUGE */}
            <div className="p-3.5 rounded-md border border-[var(--bm-border)] bg-[var(--bm-surface)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--bm-navy)]">
                  Fair Market Price Evaluation
                </span>
                <span className="font-mono text-[var(--bm-muted)]">
                  90d FMV: {formatUsdFromCents(fmvLanded)}
                </span>
              </div>
              <div className="relative pt-3 pb-1">
                <div className="h-2 rounded-full overflow-hidden flex">
                  <div className="w-1/3 bg-[#16A34A]" />
                  <div className="w-1/3 bg-[#CBD5E1]" />
                  <div className="w-1/3 bg-[#D97706]" />
                </div>
                <div
                  className="absolute top-0.5 -translate-x-1/2"
                  style={{ left: `${sku.gaugePos}%` }}
                >
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-white shadow bg-[var(--bm-navy)]" />
                </div>
              </div>
              <div className="flex justify-between text-xs text-[var(--bm-muted)]">
                <span>Good Price</span>
                <span>Fair Value</span>
                <span>High Demand</span>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="space-y-3">
              <a
                href={`/go/${encodeURIComponent(sku.bestOffer.externalSkuCode)}?src=${encodeURIComponent(sku.routePath)}`}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full py-3 px-4 rounded-md text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] transition-colors flex items-center justify-center gap-2"
              >
                <span>
                  View Best Mint Deal at {sku.bestOffer.retailer.name} —{' '}
                  {formatUsdFromCents(bestPrice)}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {/* Inline Price Drop Alert Form */}
              {alertSubmitted ? (
                <div className="rounded-md border border-[var(--bm-green)] bg-[var(--bm-green-bg)] p-3 text-xs text-[var(--bm-green)] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Alert registered for {sku.name} Mint ≤ {formatUsdFromCents(targetDropCents)}.
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <form onSubmit={handleAlertSubmit} className="flex gap-2">
                    <input
                      type="email"
                      required
                      disabled={alertSubmitting}
                      value={alertEmail}
                      onChange={(e) => {
                        setAlertEmail(e.target.value);
                        if (alertError) setAlertError(null);
                      }}
                      placeholder={`Email for drop ≤ ${formatUsdFromCents(targetDropCents)}`}
                      aria-label="Email address for price drop alert"
                      className="flex-1 px-3 py-2 rounded-md border border-[var(--bm-border)] text-xs outline-none focus:border-[var(--bm-navy)] disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={alertSubmitting}
                      className="px-3.5 py-2 rounded-md border border-[var(--bm-navy)] text-xs font-semibold text-[var(--bm-navy)] hover:bg-[var(--bm-surface)] inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>{alertSubmitting ? 'Saving...' : 'Track'}</span>
                    </button>
                  </form>
                  {alertError && (
                    <p role="alert" className="text-xs text-red-600">
                      {alertError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Dealer Protection Summary */}
            <div className="border-t border-[var(--bm-border)] pt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--bm-navy)]">
                  Top Verified Dealer: {sku.bestOffer.retailer.name}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--bm-gold)]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {sku.bestOffer.retailer.trustRating} ({sku.bestOffer.retailer.reviewCountLabel})
                </span>
              </div>
              <ul className="space-y-1.5 text-[var(--bm-muted)]">
                <li>
                  ✓ Condition:{' '}
                  <strong className="text-[var(--bm-navy)]">
                    {formatGradeLabel(sku.bestOffer.bestmintGrade)}
                  </strong>{' '}
                  (Dealer label: {sku.bestOffer.rawGrade})
                </li>
                <li>
                  ✓ Coverage:{' '}
                  <strong className="text-[var(--bm-navy)]">
                    {sku.bestOffer.warrantyDays}-day warranty
                  </strong>{' '}
                  · {sku.bestOffer.returnDays}-day returns
                </li>
                <li>✓ Notes: {sku.bestOffer.unitNote}</li>
              </ul>
            </div>
          </div>

          {/* Editorial Verdict / Scarcity Advisory */}
          <div
            className={`rounded-lg border p-4 text-xs leading-relaxed ${
              sku.scarcityWarning
                ? 'border-[#F59E0B] bg-[var(--bm-amber-bg)]'
                : 'border-[var(--bm-border)] bg-[var(--bm-surface)]'
            }`}
          >
            <div className="font-bold text-[var(--bm-navy)] mb-1">
              {sku.scarcityWarning
                ? 'Above-MSRP Scarcity Advisory'
                : 'New vs. Mint Analyst Verdict'}
            </div>
            <p className="text-[var(--bm-muted)]">{sku.verdict}</p>
          </div>
        </div>
      </section>

      {/* MULTI-DEALER COMPARISON MATRIX */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--bm-navy)]">
              Compare Verified US Dealer Offers
            </h2>
            <p className="text-xs text-[var(--bm-muted)] mt-0.5">
              Every listing is translated to BestMint Grade and checked for clean optics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['ALL', 'MINT_PLUS', 'MINT', 'NEAR_MINT'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setGradeFilter(tier)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                  gradeFilter === tier
                    ? 'bg-[var(--bm-navy)] border-[var(--bm-navy)] text-white font-medium'
                    : 'bg-white border-[var(--bm-border)] text-[var(--bm-navy)] hover:border-[var(--bm-navy)]'
                }`}
              >
                {tier === 'ALL' ? 'All Tiers' : formatGradeLabel(tier)}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden divide-y divide-[var(--bm-border)]">
          {filteredListings.map((l) => {
            const landed = calculateLandedCents(l.priceCents, l.shippingCents, includeTax);
            return (
              <div
                key={l.externalSkuCode}
                className={`p-4 flex flex-wrap items-center justify-between gap-4 ${
                  l.soldOut ? 'opacity-60 bg-[var(--bm-surface)]' : 'hover:bg-[#FAFBFD]'
                }`}
              >
                <div className="min-w-[220px] flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-bold text-sm text-[var(--bm-navy)] ${
                        l.soldOut ? 'line-through' : ''
                      }`}
                    >
                      {l.retailer.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--bm-gold)]">
                      <Star className="w-3 h-3 fill-current" />
                      {l.retailer.trustRating}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        l.bestmintGrade === 'MINT_PLUS'
                          ? 'bg-[var(--bm-green-bg)] text-[var(--bm-green)]'
                          : 'bg-[var(--bm-surface)] text-[var(--bm-navy)]'
                      }`}
                    >
                      {formatGradeLabel(l.bestmintGrade)}
                    </span>
                    <span className="font-mono text-xs text-[var(--bm-muted)]">
                      Dealer: {l.rawGrade}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--bm-muted)]">
                    {l.unitNote} · {l.warrantyDays}d warranty · {l.returnDays}d returns
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div
                      className={`font-mono text-lg font-bold tabular-nums text-[var(--bm-navy)] ${
                        l.soldOut ? 'line-through' : ''
                      }`}
                    >
                      {formatUsdFromCents(landed)}
                    </div>
                    <div className="text-xs text-[var(--bm-muted)]">
                      {l.shippingCents === 0
                        ? 'Free US Shipping'
                        : `+${formatUsdFromCents(l.shippingCents)} ship`}
                    </div>
                  </div>
                  {l.soldOut ? (
                    <span className="px-3 py-2 rounded border border-[var(--bm-border)] text-xs font-medium text-[var(--bm-muted)]">
                      Recently Sold
                    </span>
                  ) : (
                    <a
                      href={`/go/${encodeURIComponent(l.externalSkuCode)}?src=${encodeURIComponent(sku.routePath)}`}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="px-4 py-2 rounded text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Go to Dealer</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 90-DAY MARKET PERFORMANCE CHART */}
      <section className="rounded-lg border border-[var(--bm-border)] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--bm-navy)]">
              90-Day Market Performance &amp; Valuation History
            </h2>
            <p className="text-xs text-[var(--bm-muted)] mt-0.5">
              Hover or tap to inspect Mint vs. Near Mint averages against MSRP and Instant Trade-In Floor.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="px-3 py-2 rounded border border-[var(--bm-border)] bg-[var(--bm-surface)]">
              <div className="text-[var(--bm-muted)]">90d FMV</div>
              <div className="font-mono font-bold text-[var(--bm-navy)] mt-0.5">
                {formatUsdFromCents(fmvLanded)}
              </div>
            </div>
            <div className="px-3 py-2 rounded border border-[var(--bm-border)] bg-[var(--bm-surface)]">
              <div className="text-[var(--bm-muted)]">Trade-In Floor</div>
              <div className="font-mono font-bold text-[var(--bm-navy)] mt-0.5">
                {formatUsdFromCents(sku.buybackFloorCents)}
              </div>
            </div>
            <div className="px-3 py-2 rounded border border-[var(--bm-border)] bg-[var(--bm-surface)]">
              <div className="text-[var(--bm-muted)]">Retention</div>
              <div className="font-mono font-bold text-[var(--bm-navy)] mt-0.5">
                {sku.retentionPct}%
              </div>
            </div>
            <div className="px-3 py-2 rounded border border-[var(--bm-border)] bg-[var(--bm-surface)]">
              <div className="text-[var(--bm-muted)]">Floor Spread</div>
              <div className="font-mono font-bold text-[var(--bm-gold)] mt-0.5">
                {formatUsdFromCents(sku.bestOffer.priceCents - sku.buybackFloorCents)}
              </div>
            </div>
          </div>
        </div>

        <PriceHistoryChart
          history={sku.history}
          msrpCents={sku.msrpCents}
          buybackFloorCents={sku.buybackFloorCents}
        />
      </section>

      {/* TABBED DETAILS: SPECS / INSPECTION / CROSSWALK / FAQS */}
      <section className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden">
        <div className="flex border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-4 gap-6 text-xs font-semibold overflow-x-auto">
          {(
            [
              ['specs', 'Technical Specifications'],
              ['checklist', '5-Point Delivery Inspection'],
              ['crosswalk', 'BestMint Grade Crosswalk'],
              ['faqs', `Buyer FAQs (${sku.faqsJson.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`py-3.5 border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === id
                  ? 'border-[var(--bm-navy)] text-[var(--bm-navy)]'
                  : 'border-transparent text-[var(--bm-muted)] hover:text-[var(--bm-navy)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'specs' && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-xs">
              {Object.entries(sku.specJson).map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between py-2 border-b border-[var(--bm-border)]"
                >
                  <dt className="text-[var(--bm-muted)]">{k}</dt>
                  <dd className="font-mono font-medium text-right text-[var(--bm-navy)]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === 'checklist' && (
            <ol className="space-y-3 text-xs">
              {sku.checklistJson.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center font-mono font-semibold shrink-0 bg-[var(--bm-gold-bg)] text-[var(--bm-gold)]">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed text-[var(--bm-navy)]">{item}</span>
                </li>
              ))}
            </ol>
          )}

          {activeTab === 'crosswalk' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[600px]">
                <thead>
                  <tr className="border-b border-[var(--bm-border)] text-[var(--bm-muted)]">
                    <th className="p-2.5 font-semibold">BestMint Tier</th>
                    <th className="p-2.5 font-semibold">MPB</th>
                    <th className="p-2.5 font-semibold">KEH</th>
                    <th className="p-2.5 font-semibold">B&amp;H</th>
                    <th className="p-2.5 font-semibold">Adorama</th>
                    <th className="p-2.5 font-semibold">Best Buy</th>
                    <th className="p-2.5 font-semibold">eBay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bm-border)]">
                  {GRADE_CROSSWALK.map((c) => (
                    <tr key={c.grade}>
                      <td
                        className={`p-2.5 font-bold ${
                          c.grade === 'MINT_PLUS'
                            ? 'text-[var(--bm-green)]'
                            : 'text-[var(--bm-navy)]'
                        }`}
                      >
                        {c.label}
                      </td>
                      <td className="p-2.5 font-mono">{c.dealerMap.mpb}</td>
                      <td className="p-2.5 font-mono">{c.dealerMap.keh}</td>
                      <td className="p-2.5 font-mono">{c.dealerMap.bh}</td>
                      <td className="p-2.5 font-mono">{c.dealerMap.adorama}</td>
                      <td className="p-2.5 font-mono">{c.dealerMap.bestbuy}</td>
                      <td className="p-2.5 font-mono">{c.dealerMap.ebay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="space-y-4 text-xs">
              {sku.faqsJson.map((faq, idx) => (
                <div
                  key={idx}
                  className="pb-4 border-b border-[var(--bm-border)] last:border-b-0 last:pb-0"
                >
                  <h3 className="font-bold text-sm text-[var(--bm-navy)]">{faq.q}</h3>
                  <p className="text-[var(--bm-muted)] mt-1 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
