'use client';

import { useCallback, useEffect } from 'react';

import { INFO_KEY } from '@/lib/info';

import { useStored } from './use-stored';

const STATES = ['open', 'closed'] as const;

export function useInfoOpen() {
  const [state, set] = useStored(INFO_KEY, STATES, 'closed');

  useEffect(() => {
    const follow = (event: StorageEvent) => {
      if (event.key === INFO_KEY) document.documentElement.dataset.info = event.newValue ?? 'closed';
    };
    window.addEventListener('storage', follow);
    return () => window.removeEventListener('storage', follow);
  }, []);

  const setOpen = useCallback(
    (open: boolean) => {
      const next = open ? 'open' : 'closed';
      document.documentElement.dataset.info = next;
      set(next);
    },
    [set],
  );
  return [state === 'open', setOpen] as const;
}
