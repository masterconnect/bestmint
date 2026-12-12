import type { Metadata } from 'next';
import { getLensSkus } from '@/lib/catalog';
import { CatalogDirectoryView } from '@/components/CatalogDirectoryView';

export const metadata: Metadata = {
  title: 'Mint & Open-Box Mirrorless Lenses',
  description:
    'Browse verified Mint and Like-New G Master, Canon RF L-Series, and NIKKOR Z S-Line lenses with optics-first condition verification and 180-day dealer warranties.',
};

export default function LensesDirectoryPage() {
  const lenses = getLensSkus();
  return (
    <CatalogDirectoryView
      skus={lenses}
      heading="Mint & Open-Box Mirrorless Lenses"
      subheading="Compare pro zooms and primes across Sony E, Canon RF, and Nikon Z mounts—fungus, haze, and scratched glass excluded."
    />
  );
}
