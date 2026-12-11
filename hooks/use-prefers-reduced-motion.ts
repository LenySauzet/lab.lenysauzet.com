'use client';

import { useSyncExternalStore } from 'react';

import { onReducedMotionChange, prefersReducedMotion } from '@/lib/motion';

export function usePrefersReducedMotion() {
  return useSyncExternalStore(onReducedMotionChange, prefersReducedMotion, () => false);
}
