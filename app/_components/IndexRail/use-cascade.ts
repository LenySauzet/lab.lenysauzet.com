'use client';

import { animate, motionValue, useMotionValue, useMotionValueEvent, type MotionValue } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';

const BEAT = 0.0375;
const WALK = 0.22;
const FADE = { duration: 0.3, ease: [0.22, 0.61, 0.36, 1] } as const;
const AT_ONCE = { duration: 0 } as const;

const beatOf = (count: number) => Math.min(BEAT, WALK / Math.max(1, count - 1));

export const walkDuration = (count: number) => beatOf(count) * Math.max(0, count - 1);

export function useCascade(keys: readonly string[], opened: boolean, still: boolean): Map<string, MotionValue<number>> {
  const shown = useMemo(() => new Map(keys.map((key) => [key, motionValue(0)] as const)), [keys]);
  const walk = useMemo(() => [...shown.values()], [shown]);
  const boundary = useMotionValue(0);
  const told = useRef(0);
  const count = walk.length;

  useEffect(() => {
    if (!count) return;
    const last = (told.current || count) - 1;
    told.current = 0;
    boundary.set(0);
    const running = animate(boundary, last, {
      duration: still ? 0 : beatOf(count) * last,
      ease: 'linear',
      onComplete: () => boundary.set(count - 1),
    });
    return () => running.stop();
  }, [opened, still, count, boundary]);

  useMotionValueEvent(boundary, 'change', (reached) => {
    while (told.current < count && told.current <= reached) {
      animate(walk[told.current], opened ? 1 : 0, still ? AT_ONCE : FADE);
      told.current += 1;
    }
  });

  return shown;
}
