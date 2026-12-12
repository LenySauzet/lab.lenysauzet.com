import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { TooltipProvider } from '@/components/ui/tooltip';
import { INFO_SCRIPT } from '@/lib/info';
import { site } from '@/lib/site';

import { bodyClassName } from './_components/document';
import { Palette } from './_components/Palette';
import { ThemeProvider } from './_components/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  openGraph: { siteName: site.name, type: 'website' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INFO_SCRIPT }} />
      </head>
      <body className={bodyClassName}>
        <ThemeProvider>
          <TooltipProvider delayDuration={400}>
            {children}
            <Palette />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
