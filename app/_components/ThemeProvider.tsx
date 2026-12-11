'use client';

import { ThemeProvider as NextThemes } from 'next-themes';
import type { ReactNode } from 'react';

import { useShownEntry } from '@/hooks/use-shown-entry';
import { useTone } from '@/hooks/use-tone';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { entry } = useShownEntry();
  const tone = useTone(entry);
  const forced = !entry ? 'dark' : tone === 'theme' ? undefined : tone;
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem forcedTheme={forced}>
      {children}
    </NextThemes>
  );
}
