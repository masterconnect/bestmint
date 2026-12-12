'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/', label: 'Marketplace' },
  { href: '/cameras', label: 'Cameras' },
  { href: '/lenses', label: 'Lenses' },
  { href: '/deals', label: 'Deals' },
  { href: '/index', label: 'MintPulse Index', badge: 'Live' },
  { href: '/compare', label: 'Compare' },
  { href: '/guides', label: 'Guides' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[var(--bm-border)]">
      {/* Top Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded flex items-center justify-center text-white font-bold text-sm bg-[var(--bm-navy)]">
            B
          </div>
          <div className="leading-tight">
            <div className="text-lg font-bold tracking-[-0.03em] text-[var(--bm-navy)]">
              Best<span className="text-[var(--bm-gold)]">Mint</span>
            </div>
            <div className="text-xs leading-none text-[var(--bm-muted)] hidden sm:block">
              Camera &amp; Lens Price Index
            </div>
          </div>
        </Link>

        {/* Chrono24-Style Global Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--bm-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search verified Mint cameras, lenses, or ref. (e.g. a7 IV, X100VI, Q3)..."
              aria-label="Search cameras and lenses"
              className="w-full pl-10 pr-4 py-2 text-xs rounded-full border border-[var(--bm-border)] bg-[var(--bm-surface)] text-[var(--bm-navy)] outline-none focus:border-[var(--bm-navy)] transition-colors"
            />
          </div>
        </form>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/index"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--bm-border)] text-xs font-medium text-[var(--bm-navy)] hover:bg-[var(--bm-surface)] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--bm-green)]" />
            <span>US · USD</span>
          </Link>
          <Link
            href="/watchlist"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--bm-border)] text-xs font-semibold text-[var(--bm-navy)] hover:bg-[var(--bm-surface)] transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Watchlist</span>
          </Link>
          <Link
            href="/deals"
            className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-xs font-semibold text-white bg-[var(--bm-navy)] hover:bg-[var(--bm-navy-hover)] transition-colors"
          >
            Compare Deals
          </Link>
        </div>
      </div>

      {/* Secondary Navigation Strip */}
      <div className="border-t border-[var(--bm-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 overflow-x-auto">
          <nav aria-label="Primary Navigation" className="flex items-center gap-6 text-xs font-medium whitespace-nowrap">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'border-[var(--bm-navy)] text-[var(--bm-navy)] font-semibold'
                      : 'border-transparent text-[var(--bm-muted)] hover:text-[var(--bm-navy)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-[var(--bm-gold-bg)] text-[var(--bm-gold)]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--bm-muted)] shrink-0">
            <span className="w-2 h-2 rounded-full bg-[var(--bm-green)] inline-block" />
            <span>6 Authorized US Dealers · Optics-First Verified</span>
          </div>
        </div>
      </div>
    </header>
  );
}
