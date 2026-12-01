import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/manrope';
import '@/styles/globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { palette } from '@/lib/theme';
import { SITE_NAME, TAGLINE } from '@/lib/brand';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const DESCRIPTION = `${TAGLINE} Compre ingressos para shows, festas e festivais com segurança e receba na hora no seu celular.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${TAGLINE}`, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: '/favicon.svg', apple: '/favicon.svg' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'black-translucent' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'pt_BR',
    title: `${SITE_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
    images: [{ url: '/images/hero-crowd.jpg', alt: SITE_NAME }],
  },
  twitter: { card: 'summary_large_image', title: `${SITE_NAME} — ${TAGLINE}`, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: palette.ink };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:text-sm focus:font-bold">
          Pular para o conteúdo
        </a>
        <AppProviders>
          <Header />
          <main id="conteudo" className="min-h-[60vh]">
            {children}
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
