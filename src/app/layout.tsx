import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
import { MainWrapper } from '@/components/layout/MainWrapper';

export const metadata: Metadata = {
  title: {
    default: 'DSS Pendingin Panen | Metode SAW',
    template: '%s | DSS Pendingin Panen',
  },
  description:
    'Sistem Pendukung Keputusan (DSS) untuk memilih teknologi pendingin hasil panen berbasis energi terbarukan menggunakan metode Simple Additive Weighting (SAW).',
  keywords: ['DSS', 'SAW', 'Simple Additive Weighting', 'sistem pendingin', 'energi terbarukan', 'pasca panen'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="app-layout">
          <Sidebar />
          <MainWrapper>
            {children}
          </MainWrapper>
        </div>
      </body>
    </html>
  );
}
