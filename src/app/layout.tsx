import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://bestmint.com'),
  title: {
    default: 'BestMint — Mint & Open-Box Mirrorless Camera & Lens Price Index',
    template: '%s | BestMint Camera Price Index',
  },
  description:
    'Compare verified Mint, Like-New, and Open-Box mirrorless camera & lens prices across MPB, KEH, B&H Used, Adorama, and Best Buy with standardized optics-first grading and 90-day market valuation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[var(--bm-navy)] antialiased font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
