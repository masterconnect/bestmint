import type { Metadata } from 'next';
import { getAllSkus, getMintPulseIndexes } from '@/lib/catalog';
import { buildIndexCollectionJsonLd } from '@/lib/jsonld';
import { MintPulseIndexView } from '@/components/MintPulseIndexView';

export const metadata: Metadata = {
  title: 'MintPulse — Mirrorless Camera & Lens Price Index',
  description:
    'Track daily 90-day Mint & Open-Box camera and lens price performance, value retention percentages, and instant trade-in floors across Sony, Fujifilm, Canon, Nikon, and Leica.',
};

export default function IndexPage() {
  const skus = getAllSkus();
  const indexes = getMintPulseIndexes();
  const jsonLd = buildIndexCollectionJsonLd(skus);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          MintPulse Market Index
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--bm-navy)] mt-1">
          North America Mint Camera &amp; Lens Price Index
        </h1>
        <p className="text-xs text-[var(--bm-muted)] mt-1.5 leading-relaxed">
          Daily verified Mint &amp; Open-Box valuation index tracking the most actively traded mirrorless camera bodies and lenses across 6 North American authorized used dealers (Base = 1,000 pts).
        </p>
      </div>

      <MintPulseIndexView indexes={indexes} skus={skus} />
    </div>
  );
}
