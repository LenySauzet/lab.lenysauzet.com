'use client';

import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { EASE } from '@/lib/motion';

export interface HintTarget {
  id: string;
  label: ReactNode;
  center: number;
  bound: number;
}

interface HintProps {
  target?: HintTarget;
  previous?: HintTarget;
  travel: number;
}

const PADDING = 24;
const SHIFT = 28;
const GLIDE = { duration: 0.32, ease: EASE } as const;
const ARRIVE = { duration: 0.42, ease: [0.32, 0.72, 0, 1] } as const;
const DEPART = { duration: 0.26, ease: [0.4, 0, 1, 1] } as const;
const HERE = { opacity: 1, x: 0, filter: 'blur(0px)' };
const BUBBLE = { opacity: 0, scale: 0.96, filter: 'blur(4px)' };
const LABEL = 'flex items-center gap-1.5 whitespace-nowrap';

export function Hint({ target, previous, travel }: HintProps) {
  const still = usePrefersReducedMotion();
  const width = useMotionValue(0);
  const x = useMotionValue(0);
  const label = useRef<HTMLSpanElement>(null);
  const away = (side: number) => ({ opacity: 0, x: side * travel * SHIFT, filter: 'blur(4px)' });

  useLayoutEffect(() => {
    if (!target || !label.current) return;
    const next = label.current.offsetWidth + PADDING;
    const left = Math.min(target.center - next / 2, target.bound - next);
    if (still || !travel) {
      width.set(next);
      x.set(left);
      return;
    }
    const glides = [animate(width, next, GLIDE), animate(x, left, GLIDE)];
    return () => glides.forEach((glide) => glide.stop());
  }, [target, travel, still, width, x]);

  const sliding = !still && travel !== 0 && previous;

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          aria-hidden
          initial={still ? false : BUBBLE}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={still ? undefined : BUBBLE}
          transition={{ duration: 0.18, ease: EASE }}
          style={{ x, width }}
          className="pointer-events-none absolute top-full left-0 mt-2.5 flex h-7 origin-top items-center justify-center overflow-hidden rounded-md border bg-card text-xs text-foreground"
        >
          {sliding && (
            <motion.span
              key={`${previous.id}>${target.id}`}
              initial={HERE}
              animate={away(-1)}
              transition={DEPART}
              className={`absolute inset-0 justify-center ${LABEL}`}
            >
              {previous.label}
            </motion.span>
          )}
          <motion.span key={target.id} initial={sliding ? away(1) : false} animate={HERE} transition={ARRIVE} className={LABEL}>
            <span ref={label} className={LABEL}>
              {target.label}
            </span>
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
