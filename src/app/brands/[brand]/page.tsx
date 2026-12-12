import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllSkus, getMintPulseIndexes } from '@/lib/catalog';
import { buildIndexCollectionJsonLd } from '@/lib/jsonld';
import { CatalogDirectoryView } from '@/components/CatalogDirectoryView';

const BRAND_SLUGS = ['sony', 'fujifilm', 'canon', 'nikon', 'leica'] as const;

const BRAND_META: Record<
  (typeof BRAND_SLUGS)[number],
  { display: 'Sony' | 'Fujifilm' | 'Canon' | 'Nikon' | 'Leica'; tagline: string }
> = {
  sony: {
    display: 'Sony',
    tagline:
      'Compare verified Mint & Open-Box Sony Alpha bodies (a7 IV, a7R V) and G Master II lenses across 6 US dealers.',
  },
  fujifilm: {
    display: 'Fujifilm',
    tagline:
      'Track Fujifilm X100VI above-MSRP scarcity spreads alongside verified Mint X-T5 and GFX100S II medium-format pricing.',
  },
  canon: {
    display: 'Canon',
    tagline:
      'Find deep verified Mint discounts on Canon EOS R5, R6 Mark II, and RF L-Series glass with 90–180 day dealer warranties.',
  },
  nikon: {
    display: 'Nikon',
    tagline:
      'Compare verified Mint Nikon Z8 bodies and NIKKOR Z S-Line pro glass with zero mechanical shutter wear risk.',
  },
  leica: {
    display: 'Leica',
    tagline:
      'High-retention Leica Q3 and M11 Mint dossiers with presentation box checks and instant trade-in floor spreads.',
  },
};

export function generateStaticParams() {
  return BRAND_SLUGS.map((brand) => ({ brand }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const { brand } = await params;
  const meta = BRAND_META[brand.toLowerCase() as keyof typeof BRAND_META];
  if (!meta) return { title: 'Brand Not Found' };

  return {
    title: `Mint & Open-Box ${meta.display} Camera & Lens Prices`,
    description: meta.tagline,
  };
}

export default async function BrandHubPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand } = await params;
  const meta = BRAND_META[brand.toLowerCase() as keyof typeof BRAND_META];
  if (!meta) notFound();

  const brandSkus = getAllSkus().filter((s) => s.brand === meta.display);
  const pulse = getMintPulseIndexes().find((p) => p.id === meta.display);
  const jsonLd = buildIndexCollectionJsonLd(brandSkus);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {pulse && (
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[var(--bm-navy)]">{pulse.name} MintPulse Index</span>
              <span className="font-mono font-bold text-[var(--bm-navy)]">{pulse.points} pts</span>
              <span
                className={`font-mono font-semibold ${
                  pulse.positive ? 'text-[var(--bm-green)]' : 'text-[var(--bm-amber)]'
                }`}
              >
                {pulse.deltaLabel} (90d)
              </span>
            </div>
            <span className="text-[var(--bm-muted)]">
              {brandSkus.length} tracked {meta.display} models · North America USD
            </span>
          </div>
        </div>
      )}
      <CatalogDirectoryView
        skus={brandSkus}
        heading={`${meta.display} Mint & Open-Box Price Index`}
        subheading={meta.tagline}
        lockedBrand={meta.display}
      />
    </div>
  );
}
