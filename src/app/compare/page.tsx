import type { Metadata } from 'next';
import { getAllSkus } from '@/lib/catalog';
import { CompareToolView } from '@/components/CompareToolView';

export const metadata: Metadata = {
  title: 'Compare Mint Camera & Lens Prices Side-by-Side',
  description:
    'Compare up to 3 mirrorless cameras or lenses side-by-side across Mint price, MSRP discount, 90-day FMV, Value Retention %, and Instant Trade-In Floor spread.',
};

export default function ComparePage() {
  const skus = getAllSkus();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="max-w-2xl space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Decision Tool
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--bm-navy)]">
          Side-by-Side Camera &amp; Lens Comparison
        </h1>
        <p className="text-xs text-[var(--bm-muted)] leading-relaxed">
          Evaluate real secondary-market value retention, downside buyback floor spread, and top verified Mint offers side-by-side before you buy.
        </p>
      </div>

      <CompareToolView skus={skus} />
    </div>
  );
}
