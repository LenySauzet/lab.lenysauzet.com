'use client';

import { animate, motionValue, useMotionValue, useMotionValueEvent, type MotionValue } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';

import { AT_ONCE, EASE } from '@/lib/motion';

const BEAT = 0.0375;
const WALK = 0.22;
const ARRIVAL_BEAT = 0.06;
const ARRIVAL_WALK = 0.9;
const FADE = { duration: 0.3, ease: EASE } as const;
const ARRIVAL_FADE = { duration: 0.6, ease: EASE } as const;

const beatOf = (count: number, beat = BEAT, walk = WALK) => Math.min(beat, walk / Math.max(1, count - 1));

export const walkDuration = (count: number) => beatOf(count) * Math.max(0, count - 1);

export function walkOf(count: number, told: number, arriving: boolean) {
  const from = arriving ? -1 : 0;
  const to = (told || count) - 1;
  const beat = arriving ? beatOf(count, ARRIVAL_BEAT, ARRIVAL_WALK) : beatOf(count);
  return { from, to, duration: beat * (to - from) };
}

export function useCascade(
  keys: readonly string[],
  opened: boolean,
  still: boolean,
  arrivalDelay: number,
): Map<string, MotionValue<number>> {
  const shown = useMemo(() => new Map(keys.map((key) => [key, motionValue(0)] as const)), [keys]);
  const walk = useMemo(() => [...shown.values()], [shown]);
  const boundary = useMotionValue(0);
  const told = useRef(0);
  const born = useRef<{ at: number; opened: boolean }>(undefined);
  const arriving = useRef(false);
  const count = walk.length;

  useEffect(() => {
    if (!count) return;
    born.current ??= { at: performance.now(), opened };
    const wait = arrivalDelay - (performance.now() - born.current.at) / 1000;
    arriving.current = born.current.opened && opened && !still && wait > 0;
    const { from, to, duration } = walkOf(count, told.current, arriving.current);
    told.current = 0;
    boundary.set(from);
    const running = animate(boundary, to, {
      duration: still ? 0 : duration,
      delay: arriving.current ? wait : 0,
      ease: 'linear',
      onComplete: () => {
        arriving.current = false;
        boundary.set(count - 1);
      },
    });
    return () => running.stop();
  }, [opened, still, count, boundary, arrivalDelay]);

  useMotionValueEvent(boundary, 'change', (reached) => {
    while (told.current < count && told.current <= reached) {
      animate(walk[told.current], opened ? 1 : 0, still ? AT_ONCE : arriving.current ? ARRIVAL_FADE : FADE);
      told.current += 1;
    }
  });

  return shown;
}
