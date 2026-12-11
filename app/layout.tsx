import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: 'The Lab of Lény Sauzet',
  description: 'Experiments in graphics, simulation and interfaces.',
  metadataBase: new URL('https://lab.lenysauzet.com'),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-neutral-950 text-neutral-200 antialiased">{children}</body>
    </html>
  );
}
