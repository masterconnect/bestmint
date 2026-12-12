import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#243044] bg-[var(--bm-navy)] text-[#CBD5E1] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-2.5">
          <div className="text-base font-bold text-white tracking-tight">
            Best<span className="text-[var(--bm-gold)]">Mint</span>
          </div>
          <p className="leading-relaxed text-[#94A3B8]">
            The North America price index for verified Mint &amp; Open-Box mirrorless camera bodies and lenses. Standardized optics-first grading across MPB, KEH, B&amp;H, Adorama, Best Buy, and eBay Top Rated Plus.
          </p>
        </div>

        <div>
          <div className="font-semibold text-white mb-2.5">Featured Dossiers</div>
          <ul className="space-y-1.5 text-[#94A3B8]">
            <li>
              <Link href="/cameras/sony-a7-iv" className="hover:text-white transition-colors">
                Sony Alpha a7 IV Mint Price
              </Link>
            </li>
            <li>
              <Link href="/cameras/fujifilm-x100vi" className="hover:text-white transition-colors">
                Fujifilm X100VI Open-Box Price
              </Link>
            </li>
            <li>
              <Link href="/lenses/sony-fe-24-70mm-f2-8-gm-ii" className="hover:text-white transition-colors">
                Sony FE 24-70mm f/2.8 GM II
              </Link>
            </li>
            <li>
              <Link href="/cameras/canon-eos-r5" className="hover:text-white transition-colors">
                Canon EOS R5 Mint Price
              </Link>
            </li>
            <li>
              <Link href="/cameras/leica-q3" className="hover:text-white transition-colors">
                Leica Q3 Mint Price
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="font-semibold text-white mb-2.5">Market Index &amp; Guides</div>
          <ul className="space-y-1.5 text-[#94A3B8]">
            <li>
              <Link href="/index" className="hover:text-white transition-colors">
                MintPulse Camera Index
              </Link>
            </li>
            <li>
              <Link href="/guides/condition-crosswalk" className="hover:text-white transition-colors">
                BestMint Grade Crosswalk
              </Link>
            </li>
            <li>
              <Link href="/methodology" className="hover:text-white transition-colors">
                Valuation Methodology
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="font-semibold text-white mb-2.5">Compliance &amp; Disclosure</div>
          <ul className="space-y-1.5 text-[#94A3B8]">
            <li>
              <Link href="/disclosure" className="hover:text-white transition-colors">
                FTC Affiliate Disclosure &amp; Privacy
              </Link>
            </li>
            <li>
              <Link href="/sitemap.xml" className="hover:text-white transition-colors">
                XML Sitemap
              </Link>
            </li>
            <li>North America · English (US) · USD</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap justify-between gap-2 text-[#94A3B8]">
          <span>© 2026 bestmint.com — Mint &amp; Open-Box Mirrorless Camera &amp; Lens Price Index</span>
          <span>Independent Price Comparison · Not affiliated with camera manufacturers</span>
        </div>
      </div>
    </footer>
  );
}
