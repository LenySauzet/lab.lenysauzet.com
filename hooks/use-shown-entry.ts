'use client';

import { useParams } from 'next/navigation';

import { findEntry } from '@/lib/experiments/catalogue';

import { useCurrent } from './use-current';

export const HOME = 'home';

export function useShownEntry() {
  const { slug } = useParams<{ slug?: string }>();
  const drawn = useCurrent((state) => state.drawn);
  const id = drawn ?? slug ?? HOME;
  return { id, entry: findEntry(id) };
}
