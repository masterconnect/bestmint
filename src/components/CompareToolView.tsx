'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { CatalogSku } from '@/lib/catalog';
import { formatGradeLabel, formatUsdFromCents } from '@/lib/grades';

interface CompareToolViewProps {
  skus: CatalogSku[];
}

export function CompareToolView({ skus }: CompareToolViewProps) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    'sony-a7-iv',
    'canon-eos-r5',
    'leica-q3',
  ]);

  const selectedSkus = selectedSlugs
    .map((slug) => skus.find((s) => s.slug === slug))
    .filter((s): s is CatalogSku => Boolean(s));

  function updateSlot(slotIdx: number, slug: string) {
    setSelectedSlugs((prev) => {
      const next = [...prev];
      next[slotIdx] = slug;
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* 3-Slot Model Picker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((slot) => (
          <div
            key={slot}
            className="rounded-lg border border-[var(--bm-border)] bg-[var(--bm-surface)] p-4 space-y-2"
          >
            <label className="block text-xs font-semibold text-[var(--bm-muted)]">
              Model {slot + 1}
            </label>
            <select
              value={selectedSlugs[slot] ?? skus[0].slug}
              onChange={(e) => updateSlot(slot, e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--bm-border)] bg-white text-xs font-semibold text-[var(--bm-navy)] outline-none"
            >
              {skus.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({formatUsdFromCents(s.bestOffer.priceCents)})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Comparison Matrix */}
      <div className="rounded-lg border border-[var(--bm-border)] bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--bm-border)]">
              <th className="p-4 w-44 text-[var(--bm-muted)] font-semibold bg-[var(--bm-surface)]">
                Valuation &amp; Specs
              </th>
              {selectedSkus.map((s) => (
                <th key={s.slug} className="p-4 align-top border-l border-[var(--bm-border)]">
                  <Link href={s.routePath} className="block group space-y-2">
                    <img
                      src={s.imageUrl}
                      alt={s.name}
                      className="w-full aspect-[4/3] max-h-36 object-cover rounded bg-[#ECECE8]"
                    />
                    <div className="font-bold text-sm text-[var(--bm-navy)] group-hover:underline">
                      {s.name}
                    </div>
                    <div className="font-mono text-xs text-[var(--bm-muted)] font-normal">
                      {s.refCode} · {s.mount}
                    </div>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--bm-border)]">
            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                Best Verified Mint
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)]">
                  <div className="font-mono text-lg font-bold text-[var(--bm-navy)]">
                    {formatUsdFromCents(s.bestOffer.priceCents)}
                  </div>
                  <div className="text-[var(--bm-muted)]">
                    {s.bestOffer.retailer.name} ({formatGradeLabel(s.bestOffer.bestmintGrade)})
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                Retail MSRP &amp; Spread
              </td>
              {selectedSkus.map((s) => {
                const pct = (((s.bestOffer.priceCents - s.msrpCents) / s.msrpCents) * 100).toFixed(1);
                return (
                  <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] font-mono">
                    <div>{formatUsdFromCents(s.msrpCents)}</div>
                    <div
                      className={`font-semibold ${
                        s.scarcityWarning ? 'text-[var(--bm-amber)]' : 'text-[var(--bm-green)]'
                      }`}
                    >
                      {Number(pct) > 0 ? `+${pct}%` : `${pct}%`} vs MSRP
                    </div>
                  </td>
                );
              })}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                90-Day Fair Market Value
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] font-mono font-semibold text-[var(--bm-navy)]">
                  {formatUsdFromCents(s.fmv90dCents)}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                Instant Trade-In Floor
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] font-mono">
                  <div className="font-semibold text-[var(--bm-navy)]">
                    {formatUsdFromCents(s.buybackFloorCents)}
                  </div>
                  <div className="text-[var(--bm-gold)]">
                    Spread: {formatUsdFromCents(s.bestOffer.priceCents - s.buybackFloorCents)}
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                90-Day Value Retention
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] font-mono font-bold text-[var(--bm-navy)]">
                  {s.retentionPct}%
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                Top Dealer Coverage
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] text-[var(--bm-navy)]">
                  {s.bestOffer.warrantyDays}d Warranty · {s.bestOffer.returnDays}d Returns
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-3.5 font-semibold text-[var(--bm-muted)] bg-[var(--bm-surface)]">
                Analyst Verdict
              </td>
              {selectedSkus.map((s) => (
                <td key={s.slug} className="p-3.5 border-l border-[var(--bm-border)] text-[var(--bm-muted)] leading-relaxed align-top">
                  {s.verdict}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
