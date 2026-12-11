'use client';

import { toneOf, type Tone } from '@lab/kit';
import { useSyncExternalStore } from 'react';

import type { Entry } from '@/lib/experiments/types';

import { useCurrent } from './use-current';

const unsubscribed = () => () => {};

export function useTone(entry: Entry | undefined): Tone | 'theme' {
  const store = useCurrent((state) => state.store);
  const values = useSyncExternalStore(store?.subscribe ?? unsubscribed, () => store?.get(), () => undefined);
  return entry ? toneOf(entry.meta, values) : 'theme';
}
