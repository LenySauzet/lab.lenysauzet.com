'use client';

import { ThemeProvider as NextThemes } from 'next-themes';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { slug } = useParams<{ slug?: string }>();
  const tone = useTone(slug ? findEntry(slug) : undefined);
  const forced = !slug ? 'dark' : tone === 'theme' ? undefined : tone;
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange forcedTheme={forced}>
      {children}
    </NextThemes>
  );
}
