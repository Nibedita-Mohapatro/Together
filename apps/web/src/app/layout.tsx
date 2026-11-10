import type { Metadata, Viewport } from 'next';
import './globals.css';
import Providers from '@/store/Providers';

export const viewport: Viewport = {
  themeColor: '#FFFAF7',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Together ♡ — Miles apart. Closer at heart.',
  description:
    'A cozy, romantic and playful 1v1 multiplayer social gaming world designed for long-distance couples, best friends, and people who want to feel closer.',
  keywords: [
    'together',
    'couples games',
    'long distance relationship',
    '1v1 multiplayer',
    'cozy games',
    'social games',
    'online games for two',
  ],
  authors: [{ name: 'Together Team' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cozy-bg text-cozy-dark antialiased selection:bg-cozy-rose-light selection:text-cozy-dark font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
