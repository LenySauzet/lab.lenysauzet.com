'use client';

import { toneOf, type Tone } from '@lab/kit';
import { useSyncExternalStore } from 'react';

import type { Entry } from '@/lib/experiments/types';

import { useShownEntry } from './use-shown-entry';
import { useStage } from './use-stage';

const unsubscribed = () => () => {};

export function useTone(entry: Entry | undefined): Tone | 'theme' {
  const store = useStage((state) => state.store);
  const tone = () => (entry ? toneOf(entry.meta, store?.get()) : 'theme');
  return useSyncExternalStore(store?.subscribe ?? unsubscribed, tone, () => (entry ? toneOf(entry.meta) : 'theme'));
}

export function useShownTone(): Tone | 'theme' {
  const { entry } = useShownEntry();
  const tone = useTone(entry);
  return entry ? tone : 'dark';
}
