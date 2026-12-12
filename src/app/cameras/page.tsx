import type { Metadata } from 'next';
import { getCameraSkus } from '@/lib/catalog';
import { CatalogDirectoryView } from '@/components/CatalogDirectoryView';

export const metadata: Metadata = {
  title: 'Mint & Open-Box Mirrorless Camera Bodies',
  description:
    'Browse verified Mint, Like-New, and Open-Box mirrorless camera bodies from Sony, Fujifilm, Canon, Nikon, and Leica across MPB, KEH, B&H, Adorama, and Best Buy.',
};

export default function CamerasDirectoryPage() {
  const cameras = getCameraSkus();
  return (
    <CatalogDirectoryView
      skus={cameras}
      heading="Mint & Open-Box Mirrorless Camera Bodies"
      subheading="Filter verified full-frame, APS-C, and medium-format bodies by brand, lens mount, BestMint condition tier, and max landed price."
    />
  );
}
