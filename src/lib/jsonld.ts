import type { CatalogSku } from '@/lib/catalog';

const SITE_URL = 'https://bestmint.com';

export function buildSkuJsonLd(sku: CatalogSku) {
  const activeListings = sku.listings.filter((l) => !l.soldOut);
  const prices = activeListings.map((l) => l.priceCents / 100);
  const lowPrice = prices.length ? Math.min(...prices) : sku.bestOffer.priceCents / 100;
  const highPrice = prices.length ? Math.max(...prices) : sku.bestOffer.priceCents / 100;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${sku.name} (Mint & Open-Box)`,
    sku: sku.refCode,
    mpn: sku.refCode,
    brand: {
      '@type': 'Brand',
      name: sku.brand,
    },
    image: `${SITE_URL}${sku.imageUrl}`,
    description: sku.verdict,
    category: sku.category === 'BODY' ? 'Mirrorless Cameras' : 'Camera Lenses',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: lowPrice.toFixed(2),
      highPrice: highPrice.toFixed(2),
      offerCount: activeListings.length,
      availability:
        activeListings.length > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/UsedCondition',
      offers: activeListings.map((l) => ({
        '@type': 'Offer',
        price: (l.priceCents / 100).toFixed(2),
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/UsedCondition',
        seller: {
          '@type': 'Organization',
          name: l.retailer.name,
        },
        url: l.affiliateUrl,
      })),
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: sku.faqsJson.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  return [productSchema, faqSchema];
}

export function buildIndexCollectionJsonLd(skus: CatalogSku[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'MintPulse North America Mirrorless Camera & Lens Price Index',
    url: `${SITE_URL}/index`,
    description:
      'Daily verified Mint & Open-Box price index tracking mirrorless camera bodies and lenses across North American authorized used dealers.',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: skus.length,
      itemListElement: skus.map((s, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}${s.routePath}`,
        name: s.name,
      })),
    },
  };
}

export function buildCrosswalkWebAppJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'BestMint Camera Condition Grade Crosswalk',
    url: `${SITE_URL}/guides/condition-crosswalk`,
    applicationCategory: 'ReferenceApplication',
    operatingSystem: 'All',
    description:
      'Translate MPB, KEH, B&H Used, Adorama Used, Best Buy Open-Box, and eBay Top Rated Plus camera condition grades into three standardized optics-first tiers.',
  };
}
