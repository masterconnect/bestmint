'use client';

import { useState } from 'react';
import type { SeedHistoryPoint } from '@/db/seed-data';
import { formatUsdFromCents } from '@/lib/grades';

interface PriceHistoryChartProps {
  history: SeedHistoryPoint[];
  msrpCents: number;
  buybackFloorCents: number;
}

export function PriceHistoryChart({
  history,
  msrpCents,
  buybackFloorCents,
}: PriceHistoryChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(history.length - 1);

  const W = 680;
  const H = 225;
  const padL = 16;
  const padR = 68;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allCents = [
    msrpCents,
    buybackFloorCents,
    ...history.map((d) => d.mintAvgCents),
    ...history.map((d) => d.nearMintAvgCents),
  ];
  const minVal = Math.min(...allCents);
  const maxVal = Math.max(...allCents);
  const span = Math.max(10000, maxVal - minVal);
  const yMin = Math.floor((minVal - span * 0.12) / 5000) * 5000;
  const yMax = Math.ceil((maxVal + span * 0.12) / 5000) * 5000;

  const xAt = (i: number) => padL + (i / Math.max(1, history.length - 1)) * plotW;
  const yAt = (v: number) => padT + ((yMax - v) / Math.max(1, yMax - yMin)) * plotH;

  const mintPts = history.map((d, i) => `${xAt(i)},${yAt(d.mintAvgCents)}`).join(' ');
  const nearPts = history.map((d, i) => `${xAt(i)},${yAt(d.nearMintAvgCents)}`).join(' ');
  const areaPts = `${padL},${H - padB} ${mintPts} ${xAt(history.length - 1)},${H - padB}`;

  const active = history[hoverIdx] ?? history[history.length - 1];
  const cx = xAt(hoverIdx);
  const yMsrp = yAt(msrpCents);
  const yFloor = yAt(buybackFloorCents);

  const ticks = [0, 1, 2, 3, 4].map((t) => {
    const val = Math.round(yMin + (t / 4) * (yMax - yMin));
    return { val, y: yAt(val) };
  });

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 text-xs">
        <div className="flex items-center gap-4 text-[var(--bm-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block bg-[var(--bm-navy)]" />
            Mint Avg
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block bg-[#94A3B8]" />
            Near Mint Avg
          </span>
        </div>
        <div className="font-mono tabular-nums text-xs text-[var(--bm-navy)]">
          <span>{active.label}:</span>{' '}
          <strong>Mint {formatUsdFromCents(active.mintAvgCents)}</strong>{' '}
          <span className="ml-2 text-[var(--bm-muted)]">
            Near Mint {formatUsdFromCents(active.nearMintAvgCents)}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto min-w-[460px] select-none"
        role="img"
        aria-label="90-day Mint and Near Mint camera price history chart"
      >
        {ticks.map((tk) => (
          <g key={tk.val}>
            <line
              x1={padL}
              y1={tk.y}
              x2={W - padR}
              y2={tk.y}
              stroke="#E3E6EC"
              strokeDasharray="3 3"
            />
            <text
              x={W - padR + 8}
              y={tk.y + 4}
              fill="#5E6775"
              fontSize="12"
              fontFamily="ui-monospace, monospace"
            >
              {formatUsdFromCents(tk.val)}
            </text>
          </g>
        ))}

        {/* MSRP dashed line */}
        <line
          x1={padL}
          y1={yMsrp}
          x2={W - padR}
          y2={yMsrp}
          stroke="#B68A45"
          strokeDasharray="5 4"
          strokeWidth="1.2"
        />
        <text
          x={padL + 4}
          y={Math.max(padT + 12, yMsrp - 5)}
          fill="#B68A45"
          fontSize="12"
          fontFamily="ui-monospace, monospace"
        >
          MSRP {formatUsdFromCents(msrpCents)}
        </text>

        {/* Trade-In Floor dashed line */}
        <line
          x1={padL}
          y1={yFloor}
          x2={W - padR}
          y2={yFloor}
          stroke="#94A3B8"
          strokeDasharray="3 3"
          strokeWidth="1.2"
        />
        <text
          x={padL + 4}
          y={Math.min(H - padB - 4, yFloor - 5)}
          fill="#5E6775"
          fontSize="12"
          fontFamily="ui-monospace, monospace"
        >
          Trade-In Floor {formatUsdFromCents(buybackFloorCents)}
        </text>

        <polygon points={areaPts} fill="rgba(20, 29, 43, 0.05)" />
        <polyline fill="none" stroke="#94A3B8" strokeWidth="1.6" points={nearPts} />
        <polyline fill="none" stroke="#141D2B" strokeWidth="2.4" points={mintPts} />

        {/* Interactive crosshair */}
        <line
          x1={cx}
          y1={padT}
          x2={cx}
          y2={H - padB}
          stroke="#94A3B8"
          strokeDasharray="2 2"
        />
        <circle
          cx={cx}
          cy={yAt(active.mintAvgCents)}
          r="4.5"
          fill="#141D2B"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <circle cx={cx} cy={yAt(active.nearMintAvgCents)} r="3.5" fill="#94A3B8" />

        {/* X Axis labels */}
        {history.map((d, i) => {
          if (i % 2 !== 0 && i !== history.length - 1) return null;
          const anchor =
            i === 0 ? 'start' : i === history.length - 1 ? 'end' : 'middle';
          return (
            <text
              key={d.recordedDate}
              x={xAt(i)}
              y={H - 6}
              textAnchor={anchor}
              fill="#5E6775"
              fontSize="12"
              fontFamily="ui-monospace, monospace"
            >
              {d.label}
            </text>
          );
        })}

        {/* Hover targets */}
        {history.map((d, i) => {
          const w = plotW / history.length;
          return (
            <rect
              key={d.recordedDate}
              x={xAt(i) - w / 2}
              y={padT}
              width={w}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
              onTouchStart={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>
    </div>
  );
}
