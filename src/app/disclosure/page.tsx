import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FTC Affiliate Disclosure & Privacy Policy',
  description:
    'FTC affiliate disclosure, editorial independence statement, and privacy policy for bestmint.com.',
};

export default function DisclosurePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--bm-gold)]">
          Compliance &amp; Transparency
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--bm-navy)]">
          FTC Affiliate Disclosure &amp; Privacy Policy
        </h1>
        <p className="text-xs text-[var(--bm-muted)]">
          Last updated: December 11, 2026 · bestmint.com
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-[#334155]">
        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            FTC Affiliate Disclosure
          </h2>
          <p>
            In compliance with the Federal Trade Commission (FTC) 16 CFR Part 255 guidelines, please note that <strong>bestmint.com</strong> participates in affiliate marketing programs including Impact (MPB, B&amp;H Photo Video, Adorama, Best Buy), AvantLink (KEH Camera), and the eBay Partner Network (EPN).
          </p>
          <p>
            When you click an outbound dealer link on bestmint.com and complete a qualifying purchase, we may earn a small commission at <strong>no additional cost to you</strong>. Affiliate commissions never influence our Fair Market Value calculations, BestMint Grade translations, or listing sort order—verified in-stock offers are always ranked objectively by condition tier and price.
          </p>
        </section>

        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            Brand &amp; Manufacturer Independence
          </h2>
          <p>
            bestmint.com is an independent Mint &amp; Open-Box mirrorless camera and lens price index. We are not affiliated with, endorsed by, or sponsored by Sony, Fujifilm, Canon, Nikon, Leica, or any financial or telecommunications brand. All trademarks belong to their respective owners.
          </p>
        </section>

        <section className="rounded-lg border border-[var(--bm-border)] bg-white p-6 space-y-2">
          <h2 className="text-lg font-bold text-[var(--bm-navy)]">
            Privacy &amp; Price Drop Alerts
          </h2>
          <p>
            If you subscribe to a SKU price-drop alert, your email address is used solely to deliver requested price threshold notifications. We do not sell or rent user email addresses to third parties, and every alert email includes a one-click unsubscribe link.
          </p>
        </section>
      </div>
    </div>
  );
}
