'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { BrandIndexSeries } from '@/db/seed-data';
import type { CatalogSku } from '@/lib/catalog';
import { formatUsdFromCents } from '@/lib/grades';

interface MintPulseIndexViewProps {
  indexes: BrandIndexSeries[];
  skus: CatalogSku[];
}

export function MintPulseIndexView({ indexes, skus }: MintPulseIndexViewProps) {
  const [selectedId, setSelectedId] = useState<BrandIndexSeries['id']>('ALL');
  const active = indexes.find((b) => b.id === selectedId) ?? indexes[0];

  const W = 720;
  const H = 220;
  const padL = 16;
  const padR = 56;
  const padT = 20;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minV = Math.min(...active.series, 920);
  const maxV = Math.max(...active.series, 1080);

  const xAt = (i: number) => padL + (i / (active.series.length - 1)) * plotW;
  const yAt = (v: number) => padT + ((maxV - v) / (maxV - minV)) * plotH;

  const stroke = active.positive ? '#117A4B' : '#141D2B';
  const fill = active.positive ? 'rgba(17,122,75,0.08)' : 'rgba(20,29,43,0.06)';
  const dates = ['Sep 15', 'Sep 29', 'Oct 13', 'Oct 27', 'Nov 10', 'Nov 24', 'Dec 11'];

  const pts = active.series.map((v, i) => `${xAt(i)},${yAt(v)}`).join(' ');
  const area = `${padL},${H - padB} ${pts} ${xAt(active.series.length - 1)},${H - padB}`;

  const visibleSkus =
    selectedId === 'ALL' ? skus : skus.filter((s) => s.brand === selectedId);

  return (
    <div className="space-y-8">
      {/* Brand Index Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {indexes.map((b) => {
          const isSelected = b.id === active.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedId(b.id)}
              className={`px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[var(--bm-navy)] border-[var(--bm-navy)] text-white'
                  : 'bg-white border-[var(--bm-border)] text-[var(--bm-navy)] hover:border-[var(--bm-navy)]'
              }`}
            >
              <span>{b.name}</span>
              <span
                className={`font-mono ${
                  isSelected
                    ? 'text-[#E7C88F]'
                    : b.positive
                      ? 'text-[var(--bm-green)]'
                      : 'text-[var(--bm-amber)]'
                }`}
              >
                {b.deltaLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Index Performance Chart */}
      <div className="rounded-lg border border-[var(--bm-border)] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--bm-muted)]">Selected MintPulse Index</div>
            <div className="text-xl font-bold text-[var(--bm-navy)]">{active.name} Index</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold tabular-nums text-[var(--bm-navy)]">
              {active.points} pts
            </div>
            <div
              className={`font-mono text-xs font-semibold ${
                active.positive ? 'text-[var(--bm-green)]' : 'text-[var(--bm-amber)]'
              }`}
            >
              {active.deltaLabel} (90 Days · Base 1,000)
            </div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto min-w-[460px]">
            {[920, 960, 1000, 1040, 1080].map((v) => {
              const y = yAt(v);
              return (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke={v === 1000 ? '#B68A45' : '#E3E6EC'}
                    strokeDasharray={v === 1000 ? '5 4' : '2 3'}
                  />
                  <text
                    x={W - padR + 8}
                    y={y + 4}
                    fill="#5E6775"
                    fontSize="12"
                    fontFamily="ui-monospace, monospace"
                  >
                    {v}
                  </text>
                </g>
              );
            })}
            <polygon points={area} fill={fill} />
            <polyline fill="none" stroke={stroke} strokeWidth="2.5" points={pts} />
            {active.series.map((v, i) => (
              <circle key={i} cx={xAt(i)} cy={yAt(v)} r="3.5" fill={stroke} />
            ))}
            {dates.map((d, i) => {
              if (i % 2 !== 0 && i !== dates.length - 1) return null;
              const anchor = i === 0 ? 'start' : i === dates.length - 1 ? 'end' : 'middle';
              return (
                <text
                  key={d}
                  x={xAt(i)}
                  y={H - 6}
                  textAnchor={anchor}
                  fill="#5E6775"
                  fontSize="12"
                  fontFamily="ui-monospace, monospace"
                >
                  {d}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Tracked Models Table */}
      <div className="rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--bm-border)] bg-[var(--bm-surface)] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--bm-navy)]">
            Tracked Mirrorless Models — Retention &amp; Buyback Floor Spread ({visibleSkus.length})
          </h2>
          <span className="text-xs text-[var(--bm-muted)]">Click any row for full dossier</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-[var(--bm-border)] text-[var(--bm-muted)]">
                <th className="p-3.5 font-medium">Model</th>
                <th className="p-3.5 font-medium">Category</th>
                <th className="p-3.5 font-medium text-right">MSRP</th>
                <th className="p-3.5 font-medium text-right">Best Mint</th>
                <th className="p-3.5 font-medium text-right">vs. MSRP</th>
                <th className="p-3.5 font-medium text-right">90d Retention</th>
                <th className="p-3.5 font-medium text-right">Trade-In Floor</th>
                <th className="p-3.5 font-medium text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bm-border)]">
              {visibleSkus.map((s) => {
                const pct = (((s.bestOffer.priceCents - s.msrpCents) / s.msrpCents) * 100).toFixed(1);
                return (
                  <tr key={s.slug} className="hover:bg-[var(--bm-surface)] transition-colors">
                    <td className="p-3.5">
                      <Link href={s.routePath} className="flex items-center gap-3 group">
                        <img
                          src={s.imageUrl}
                          alt=""
                          className="w-11 h-8 object-cover rounded bg-[#ECECE8]"
                        />
                        <div>
                          <div className="font-bold text-[var(--bm-navy)] group-hover:underline">
                            {s.name}
                          </div>
                          <div className="font-mono text-xs text-[var(--bm-muted)]">
                            {s.refCode}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="p-3.5 font-mono text-[var(--bm-muted)]">{s.category}</td>
                    <td className="p-3.5 font-mono text-right text-[var(--bm-muted)]">
                      {formatUsdFromCents(s.msrpCents)}
                    </td>
                    <td className="p-3.5 font-mono text-right font-bold text-[var(--bm-navy)]">
                      {formatUsdFromCents(s.bestOffer.priceCents)}
                    </td>
                    <td
                      className={`p-3.5 font-mono text-right font-semibold ${
                        s.scarcityWarning ? 'text-[var(--bm-amber)]' : 'text-[var(--bm-green)]'
                      }`}
                    >
                      {Number(pct) > 0 ? `+${pct}%` : `${pct}%`}
                    </td>
                    <td className="p-3.5 font-mono text-right text-[var(--bm-navy)]">
                      {s.retentionPct}%
                    </td>
                    <td className="p-3.5 font-mono text-right text-[var(--bm-muted)]">
                      {formatUsdFromCents(s.buybackFloorCents)}
                    </td>
                    <td className="p-3.5 text-right">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          s.scarcityWarning
                            ? 'bg-[var(--bm-amber-bg)] text-[var(--bm-amber)]'
                            : 'bg-[var(--bm-green-bg)] text-[var(--bm-green)]'
                        }`}
                      >
                        {s.priceRating}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
