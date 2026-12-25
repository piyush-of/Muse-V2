import type { Metadata } from 'next';
import { Shantell_Sans, Nunito } from 'next/font/google';
import './globals.css';

const shantellSans = Shantell_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-display',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'MUSE — Doodle Wardrobe & Daily Capsule',
  description: 'A playful virtual wardrobe that turns your real clothes into daily outfits.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${shantellSans.variable} ${nunito.variable} h-full`}>
      <body className="min-h-full bg-paper text-ink font-body antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
