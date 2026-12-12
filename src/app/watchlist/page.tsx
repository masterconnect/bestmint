import type { Metadata } from 'next';
import { getAllSkus } from '@/lib/catalog';
import { WatchlistView } from '@/components/WatchlistView';

export const metadata: Metadata = {
  title: 'Watchlist & Price Drop Alerts',
  description:
    'Manage your tracked Mint & Open-Box cameras and lenses and configure automated email price drop alerts.',
};

export default function WatchlistPage() {
  const skus = getAllSkus();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="max-w-2xl space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Automated Tracking
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--bm-navy)]">
          Watchlist &amp; Price Drop Alerts
        </h1>
        <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
          Set a target price ceiling and minimum BestMint condition tier. Our ingestion pipeline checks all 6 US dealers every 30 minutes.
        </p>
      </div>

      <WatchlistView skus={skus} />
    </div>
  );
}
