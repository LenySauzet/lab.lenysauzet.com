'use client';

import { INFO_KEY } from '@/lib/info';

import { useStored } from './use-stored';

const STATES = ['open', 'closed'] as const;

export function useInfoOpen() {
  const [state, set] = useStored(INFO_KEY, STATES, 'closed');
  const setOpen = (open: boolean) => {
    const next = open ? 'open' : 'closed';
    document.documentElement.dataset.info = next;
    set(next);
  };
  return [state === 'open', setOpen] as const;
}
