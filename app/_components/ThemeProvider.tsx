'use client';

import { ThemeProvider as NextThemes } from 'next-themes';
import type { ReactNode } from 'react';

import { useShownTone } from '@/hooks/use-tone';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const tone = useShownTone();
  const forced = tone === 'theme' ? undefined : tone;
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem forcedTheme={forced}>
      {children}
    </NextThemes>
  );
}
