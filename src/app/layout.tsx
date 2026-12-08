import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono, Newsreader } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#111110',
};

export const metadata: Metadata = {
  title: 'OGForge — Open Graph images from a single URL',
  description:
    'Design 1200x630 Open Graph cards once and serve cached PNGs from your meta tags or export up to 100 static cards as a ZIP.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-paper font-sans text-ink antialiased selection:bg-accent-wash selection:text-ink">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-rule bg-paper py-10">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 text-xs text-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-serif text-sm font-semibold text-ink">OGForge</span>
              <span className="text-rule">|</span>
              <span>Static 1200x630 PNG rendering without headless browsers.</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium text-stone">
              <Link href="/" className="py-2 hover:text-ink sm:py-0">
                Studio
              </Link>
              <Link href="/batch" className="py-2 hover:text-ink sm:py-0">
                Batch CSV
              </Link>
              <Link href="/pricing" className="py-2 hover:text-ink sm:py-0">
                Pricing
              </Link>
              <Link href="/dashboard" className="py-2 hover:text-ink sm:py-0">
                Dashboard
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
