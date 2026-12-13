'use client';

import { useStored } from './use-stored';

const STATES = ['open', 'closed'] as const;
const FRESH = 1000;

let openedAt = -Infinity;

export const justOpened = () => performance.now() - openedAt < FRESH;

export function usePanelOpen() {
  const [state, set] = useStored('lab:panel', STATES, 'open', 'closed');
  const setOpen = (open: boolean) => {
    if (open) openedAt = performance.now();
    set(open ? 'open' : 'closed');
  };
  return [state === 'open', setOpen] as const;
}
