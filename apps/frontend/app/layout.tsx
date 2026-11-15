import type { Metadata, Viewport } from 'next';
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { WagmiProvider }   from '../components/WagmiProvider';
import { ToastProvider }   from '../components/ToastProvider';

// Self-hosted at build time (no runtime request to fonts.googleapis.com, which the CSP
// and the PWA service worker made unreliable).
const display = Newsreader({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' });
const sans    = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' });
const mono    = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const viewport: Viewport = {
  themeColor: '#0B0D11',
};

export const metadata: Metadata = {
  title: {
    default:  'NEXUS LATAM — Protocolo Autónomo de Financiamiento Comercial',
    template: '%s | NEXUS LATAM',
  },
  description: 'El primer protocolo de IA que liquida, financia y audita el comercio B2B de LATAM en menos de 60 segundos. Powered by Arbitrum Stylus + Claude AI + Bitso Business.',
  keywords:    ['DeFi', 'LATAM', 'Trade Finance', 'Arbitrum', 'Bitso', 'NFT', 'AI Agents', 'ETH México', 'Hackathon', 'B2B', 'KYC', 'Carta de Crédito'],
  authors:     [{ name: 'NEXUS LATAM Team' }],
  creator:     'NEXUS LATAM',
  openGraph: {
    title:       'NEXUS LATAM — Protocolo B2B Autónomo para LATAM',
    description: '5 agentes IA que liquidan, financian y auditan comercio B2B en <60s. Arbitrum Stylus + Claude AI + Bitso Business. ETH México 2026.',
    type:        'website',
    locale:      'es_MX',
    siteName:    'NEXUS LATAM',
  },
  twitter: {
    card:        'summary_large_image',
    title:       'NEXUS LATAM — Trade Finance Autónomo para LATAM',
    description: '5 agentes IA + Arbitrum Stylus + Bitso. Settlement en <60s. ETH México 2026 Hackathon.',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable:          true,
    statusBarStyle:   'black-translucent',
    title:            'NEXUS LATAM',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <WagmiProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
