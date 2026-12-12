import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCameraSkus, getSkuBySlug } from '@/lib/catalog';
import { formatUsdFromCents } from '@/lib/grades';
import { buildSkuJsonLd } from '@/lib/jsonld';
import { SkuDossierView } from '@/components/SkuDossierView';

export function generateStaticParams() {
  return getCameraSkus().map((sku) => ({ slug: sku.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sku = getSkuBySlug(slug, 'BODY');
  if (!sku) return { title: 'Camera Not Found' };

  return {
    title: `${sku.name} Mint & Open-Box Price (${formatUsdFromCents(sku.bestOffer.priceCents)})`,
    description: `Compare verified Mint, Like-New & Open-Box ${sku.name} (${sku.refCode}) prices across MPB, KEH, B&H, Adorama & Best Buy. 90-day FMV ${formatUsdFromCents(sku.fmv90dCents)} vs MSRP ${formatUsdFromCents(sku.msrpCents)}.`,
  };
}

export default async function CameraDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sku = getSkuBySlug(slug, 'BODY');
  if (!sku) notFound();

  const jsonLd = buildSkuJsonLd(sku);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SkuDossierView sku={sku} />
    </>
  );
}
