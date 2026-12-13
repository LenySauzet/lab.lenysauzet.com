import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { INFO_SCRIPT } from '@/lib/info';
import { mediaOf, POSTER_SIZE } from '@/lib/cdn';
import { site } from '@/lib/site';

import { bodyClassName } from './_components/document';
import { Palette } from './_components/Palette';
import { ThemeProvider } from './_components/ThemeProvider';
import './globals.css';

const home = mediaOf('home');

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  authors: [{ name: site.author, url: site.portfolio }],
  openGraph: { siteName: site.name, type: 'website', images: home && [{ url: home.poster, ...POSTER_SIZE, alt: site.name }] },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INFO_SCRIPT }} />
      </head>
      <body className={bodyClassName}>
        <ThemeProvider>
          {children}
          <Palette />
        </ThemeProvider>
      </body>
    </html>
  );
}
