'use client';

import { useStored } from './use-stored';

const STATES = ['open', 'closed'] as const;

export function usePanelOpen() {
  const [state, set] = useStored('lab:panel', STATES, 'open', 'closed');
  return [state === 'open', (open: boolean) => set(open ? 'open' : 'closed')] as const;
}
