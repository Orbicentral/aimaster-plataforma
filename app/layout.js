import { Inter, IBM_Plex_Serif, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import Clarity from '@/components/Clarity';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const serif = IBM_Plex_Serif({ subsets: ['latin'], weight: ['300'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const viewport = {
  themeColor: '#081651',
};

export const metadata = {
  title: { default: 'AI Master · Área do aluno', template: '%s · AI Master' },
  description: 'Formando profissionais fluentes em IA.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${serif.variable} ${mono.variable}`}>
      <body><Clarity />{children}</body>
    </html>
  );
}
