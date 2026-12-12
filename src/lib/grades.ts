export type BestMintGrade = 'MINT_PLUS' | 'MINT' | 'NEAR_MINT';

export interface GradeTierDefinition {
  grade: BestMintGrade;
  label: string;
  shortLabel: string;
  meaning: string;
  opticsRule: string;
  cosmeticRule: string;
  dealerMap: {
    mpb: string;
    keh: string;
    bh: string;
    adorama: string;
    bestbuy: string;
    ebay: string;
  };
}

export const GRADE_CROSSWALK: GradeTierDefinition[] = [
  {
    grade: 'MINT_PLUS',
    label: 'Mint+',
    shortLabel: 'Mint+',
    meaning: 'Indistinguishable from new; factory box & accessories usually intact',
    opticsRule: 'Zero dust, zero coating marks, untouched sensor & glass',
    cosmeticRule: 'No visible marks even under direct studio inspection',
    dealerMap: {
      mpb: 'Like New',
      keh: 'LN',
      bh: '10',
      adorama: 'D',
      bestbuy: 'Open-Box Excellent',
      ebay: 'Open Box',
    },
  },
  {
    grade: 'MINT',
    label: 'Mint',
    shortLabel: 'Mint',
    meaning: 'Spotless glass & sensor; negligible micro-wear under close inspection',
    opticsRule: '100% clean optics & sensor; zero haze, fungus, or scratches',
    cosmeticRule: 'Faint strap-lug or baseplate micro-mark only on close inspection',
    dealerMap: {
      mpb: 'Excellent',
      keh: 'LN-',
      bh: '9+',
      adorama: 'E+',
      bestbuy: 'Open-Box Good',
      ebay: 'Certified Refurbished',
    },
  },
  {
    grade: 'NEAR_MINT',
    label: 'Near Mint',
    shortLabel: 'Near Mint',
    meaning: 'Minor grip/hood rub; 100% clean optics & electronics',
    opticsRule: '100% clean glass & sensor; mechanically tested to factory spec',
    cosmeticRule: 'Light grip sheen or hood edge rub; zero dents or brassing',
    dealerMap: {
      mpb: 'Good',
      keh: 'EX+',
      bh: '9',
      adorama: 'E',
      bestbuy: 'Open-Box Fair',
      ebay: 'Used - Near Mint',
    },
  },
];

export const RETAILER_POLICIES = [
  { slug: 'mpb', name: 'MPB', warranty: '180 days', returns: '14 days', network: 'Impact', rating: '4.9' },
  { slug: 'keh', name: 'KEH', warranty: '180 days', returns: '21 days', network: 'AvantLink', rating: '4.8' },
  { slug: 'bh', name: 'B&H Used', warranty: '90 days', returns: '30 days', network: 'Impact', rating: '4.9' },
  { slug: 'adorama', name: 'Adorama Used', warranty: '90 days', returns: '30 days', network: 'Impact', rating: '4.7' },
  { slug: 'bestbuy', name: 'Best Buy Open-Box', warranty: '365 days (Mfg)', returns: '15 days', network: 'Impact', rating: '4.8' },
  { slug: 'ebay', name: 'eBay Top Rated Plus', warranty: '30d MBG / 2yr Cert', returns: '30 days', network: 'eBay EPN', rating: '4.9' },
] as const;

const REJECT_PATTERNS = [
  /fungus/i,
  /haze/i,
  /for parts/i,
  /not working/i,
  /cracked/i,
  /sensor scratch/i,
  /as-is/i,
  /separation/i,
];

export function isListingRejected(description: string): boolean {
  return REJECT_PATTERNS.some((re) => re.test(description));
}

export function normalizeDealerGrade(
  retailerSlug: string,
  rawGrade: string
): BestMintGrade | null {
  const g = rawGrade.trim().toLowerCase();
  const r = retailerSlug.trim().toLowerCase();

  if (r === 'mpb') {
    if (g === 'like new') return 'MINT_PLUS';
    if (g === 'excellent') return 'MINT';
    if (g === 'good') return 'NEAR_MINT';
  }
  if (r === 'keh') {
    if (g === 'ln') return 'MINT_PLUS';
    if (g === 'ln-') return 'MINT';
    if (g === 'ex+') return 'NEAR_MINT';
  }
  if (r === 'bh') {
    if (g === '10') return 'MINT_PLUS';
    if (g === '9+') return 'MINT';
    if (g === '9') return 'NEAR_MINT';
  }
  if (r === 'adorama') {
    if (g === 'd') return 'MINT_PLUS';
    if (g === 'e+') return 'MINT';
    if (g === 'e') return 'NEAR_MINT';
  }
  if (r === 'bestbuy') {
    if (g.includes('excellent')) return 'MINT_PLUS';
    if (g.includes('good')) return 'MINT';
    if (g.includes('fair')) return 'NEAR_MINT';
  }
  if (r === 'ebay') {
    if (g.includes('open box')) return 'MINT_PLUS';
    if (g.includes('certified refurbished')) return 'MINT';
    if (g.includes('near mint')) return 'NEAR_MINT';
  }
  return null;
}

export function formatGradeLabel(grade: BestMintGrade): string {
  if (grade === 'MINT_PLUS') return 'Mint+';
  if (grade === 'MINT') return 'Mint';
  return 'Near Mint';
}

export const DEFAULT_US_TAX_RATE = 0.0825;

export function calculateLandedCents(
  priceCents: number,
  shippingCents = 0,
  includeTax = false,
  taxRate = DEFAULT_US_TAX_RATE
): number {
  const subtotal = priceCents + shippingCents;
  return includeTax ? Math.round(subtotal * (1 + taxRate)) : subtotal;
}

export function formatUsdFromCents(cents: number): string {
  return '$' + Math.round(cents / 100).toLocaleString('en-US');
}
