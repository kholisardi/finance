import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Finance — Kontrol Arus Kas',
  description: 'Catatan pemasukan dan pengeluaran pribadi',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Finance',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#09090B',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${jakarta.className} bg-[#FAFAFA] text-[#18181B] dark:bg-[#09090B] dark:text-[#FAFAFA] antialiased selection:bg-emerald-500/20 selection:text-emerald-400`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
