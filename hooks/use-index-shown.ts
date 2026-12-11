'use client';

import { useStored } from './use-stored';

const STATES = ['shown', 'hidden'] as const;

export function useIndexShown() {
  const [state, set] = useStored('lab:index', STATES, 'hidden');
  return [state === 'shown', (shown: boolean) => set(shown ? 'shown' : 'hidden')] as const;
}
