import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLensSkus, getSkuBySlug } from '@/lib/catalog';
import { formatUsdFromCents } from '@/lib/grades';
import { buildSkuJsonLd } from '@/lib/jsonld';
import { SkuDossierView } from '@/components/SkuDossierView';

export function generateStaticParams() {
  return getLensSkus().map((sku) => ({ slug: sku.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sku = getSkuBySlug(slug, 'LENS');
  if (!sku) return { title: 'Lens Not Found' };

  return {
    title: `${sku.name} Mint & Open-Box Lens Price (${formatUsdFromCents(sku.bestOffer.priceCents)})`,
    description: `Compare verified Mint & Like-New ${sku.name} (${sku.refCode}) lens prices across MPB, KEH, B&H & Adorama. 90-day FMV ${formatUsdFromCents(sku.fmv90dCents)} vs MSRP ${formatUsdFromCents(sku.msrpCents)}.`,
  };
}

export default async function LensDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sku = getSkuBySlug(slug, 'LENS');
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
