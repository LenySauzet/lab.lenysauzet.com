'use client';

import { AnimatePresence, animate, motion, useMotionValue, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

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
  travel: number;
}

const PADDING = 24;
const SHIFT = 10;
const GLIDE = { duration: 0.32, ease: EASE } as const;

const LABEL: Variants = {
  enter: (travel: number) => ({ opacity: 0, x: travel * SHIFT, filter: 'blur(4px)' }),
  here: { opacity: 1, x: 0, filter: 'blur(0px)', transition: GLIDE },
  leave: (travel: number) => ({ opacity: 0, x: -travel * SHIFT, filter: 'blur(4px)', transition: GLIDE }),
};

export function Hint({ target, travel }: HintProps) {
  const still = usePrefersReducedMotion();
  const width = useMotionValue(0);
  const x = useMotionValue(0);

  const fit = (label: HTMLSpanElement | null) => {
    if (!label || !target) return;
    const next = label.offsetWidth + PADDING;
    const left = Math.min(target.center - next / 2, target.bound - next);
    if (still || !travel) {
      width.set(next);
      x.set(left);
      return;
    }
    animate(width, next, GLIDE);
    animate(x, left, GLIDE);
  };

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          aria-hidden
          initial={still ? false : { opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={still ? undefined : { opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
          transition={{ duration: 0.18, ease: EASE }}
          style={{ x, width }}
          className="pointer-events-none absolute top-full left-0 mt-2.5 flex h-7 origin-top items-center justify-center overflow-hidden rounded-md border bg-card text-xs whitespace-nowrap text-foreground"
        >
          <AnimatePresence mode="popLayout" initial={false} custom={travel}>
            <motion.span
              key={target.id}
              ref={fit}
              custom={travel}
              variants={still ? undefined : LABEL}
              initial="enter"
              animate="here"
              exit="leave"
              className="flex items-center gap-1.5"
            >
              {target.label}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
