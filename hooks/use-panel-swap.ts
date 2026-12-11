'use client';

import { useStored } from './use-stored';

export const PANEL_SWAPS = ['wipe', 'cascade'] as const;

export function usePanelSwap() {
  return useStored('lab:panel-swap', PANEL_SWAPS, 'wipe');
}
