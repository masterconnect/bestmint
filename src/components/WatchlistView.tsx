'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bell, Trash2 } from 'lucide-react';
import type { CatalogSku } from '@/lib/catalog';
import { formatGradeLabel, formatUsdFromCents, type BestMintGrade } from '@/lib/grades';

interface AlertItem {
  id: string;
  skuSlug: string;
  minGrade: BestMintGrade;
  targetPriceCents: number;
  email: string;
  createdAt: string;
}

interface WatchlistViewProps {
  skus: CatalogSku[];
}

export function WatchlistView({ skus }: WatchlistViewProps) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [skuSlug, setSkuSlug] = useState(skus[0]?.slug ?? 'sony-a7-iv');
  const [minGrade, setMinGrade] = useState<BestMintGrade>('MINT');
  const [targetUsd, setTargetUsd] = useState('1750');
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetch('/api/alerts')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.alerts)) setAlerts(data.alerts);
      })
      .catch(() => {});
  }, []);

  async function handleCreateAlert(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('');
    const targetPriceCents = Math.round(Number(targetUsd) * 100);
    if (!email.trim() || !Number.isFinite(targetPriceCents) || targetPriceCents <= 0) {
      setStatusMsg('Please enter a valid target price and email.');
      return;
    }

    const res = await fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuSlug, minGrade, targetPriceCents, email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error ?? 'Failed to save alert.');
      return;
    }
    setAlerts((prev) => [data.alert, ...prev]);
    setEmail('');
    setStatusMsg('Price drop alert saved.');
  }

  async function handleDeleteAlert(id: string) {
    await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Create Alert Card */}
      <div className="lg:col-span-5 rounded-lg border border-[var(--bm-border)] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-[var(--bm-navy)]">
          <Bell className="w-4 h-4 text-[var(--bm-gold)]" />
          <h2>Create Price Drop Alert</h2>
        </div>
        <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
          Get notified automatically when a verified US dealer lists your target camera or lens at or below your price ceiling.
        </p>

        <form onSubmit={handleCreateAlert} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[var(--bm-navy)] mb-1">Camera / Lens</label>
            <select
              value={skuSlug}
              onChange={(e) => {
                const next = e.target.value;
                setSkuSlug(next);
                const found = skus.find((s) => s.slug === next);
                if (found) setTargetUsd(String(Math.round((found.bestOffer.priceCents - 5000) / 100)));
              }}
              className="w-full px-3 py-2 rounded border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] outline-none"
            >
              {skus.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} (Now {formatUsdFromCents(s.bestOffer.priceCents)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[var(--bm-navy)] mb-1">Minimum Grade</label>
              <select
                value={minGrade}
                onChange={(e) => setMinGrade(e.target.value as BestMintGrade)}
                className="w-full px-3 py-2 rounded border border-[var(--bm-border)] bg-white text-[var(--bm-navy)] outline-none"
              >
                <option value="MINT_PLUS">Mint+ Only</option>
                <option value="MINT">Mint or Better</option>
                <option value="NEAR_MINT">Near Mint or Better</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[var(--bm-navy)] mb-1">Target Ceiling (USD)</label>
              <input
                type="number"
                min={100}
                step={10}
                required
                value={targetUsd}
                onChange={(e) => setTargetUsd(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--bm-border)] font-mono text-[var(--bm-navy)] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[var(--bm-navy)] mb-1">Notification Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded border border-[var(--bm-border)] text-[var(--bm-navy)] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-md text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] cursor-pointer"
          >
            Activate Price Drop Alert
          </button>

          {statusMsg && (
            <p className="text-xs font-medium text-[var(--bm-green)]">{statusMsg}</p>
          )}
        </form>
      </div>

      {/* Active Alerts List */}
      <div className="lg:col-span-7 rounded-lg border border-[var(--bm-border)] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--bm-border)] bg-[var(--bm-surface)] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--bm-navy)]">
            Active Price Alerts ({alerts.length})
          </h2>
          <span className="text-xs text-[var(--bm-muted)]">Evaluated on every 30-min feed sync</span>
        </div>

        {alerts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--bm-muted)] space-y-2">
            <p>No active price alerts yet. Add a target model on the left to start tracking drops.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--bm-border)]">
            {alerts.map((a) => {
              const sku = skus.find((s) => s.slug === a.skuSlug);
              return (
                <div key={a.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <Link
                      href={sku?.routePath ?? '/'}
                      className="font-bold text-sm text-[var(--bm-navy)] hover:underline"
                    >
                      {sku?.name ?? a.skuSlug}
                    </Link>
                    <div className="text-[var(--bm-muted)] mt-0.5">
                      Min grade: <strong>{formatGradeLabel(a.minGrade)}</strong> · Target ≤{' '}
                      <strong className="font-mono text-[var(--bm-navy)]">
                        {formatUsdFromCents(a.targetPriceCents)}
                      </strong>{' '}
                      · {a.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlert(a.id)}
                    aria-label="Delete alert"
                    className="p-2 rounded border border-[var(--bm-border)] text-[var(--bm-muted)] hover:text-[#DC2626] hover:border-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
