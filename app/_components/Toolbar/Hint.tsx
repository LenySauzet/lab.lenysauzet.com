'use client';

import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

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
const SHIFT = 40;
const GLIDE = { duration: 0.36, ease: EASE } as const;
const HERE = { x: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } };
const SHOWN = { opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } };
const BUBBLE = { opacity: 0, scale: 0.96, filter: 'blur(4px)' };
const LABEL = 'flex items-center gap-1.5 whitespace-nowrap';

export function Hint({ target, previous, travel }: HintProps) {
  const still = usePrefersReducedMotion();
  const width = useMotionValue(0);
  const x = useMotionValue(0);
  const label = useRef<HTMLSpanElement>(null);
  const [departed, setDeparted] = useState<HintTarget>();
  const away = (side: number) => ({ x: side * travel * SHIFT, filter: 'blur(3px)' });

  useLayoutEffect(() => {
    const node = label.current;
    if (!target || !node) return;
    let glides: { stop: () => void }[] = [];
    let first = true;
    const fit = () => {
      const next = node.offsetWidth + PADDING;
      const left = Math.min(target.center - next / 2, target.bound - next);
      glides.forEach((glide) => glide.stop());
      if (still || !travel || !first) {
        width.set(next);
        x.set(left);
      } else {
        glides = [animate(width, next, GLIDE), animate(x, left, GLIDE)];
      }
      first = false;
    };
    const watch = new ResizeObserver(fit);
    watch.observe(node);
    return () => {
      watch.disconnect();
      glides.forEach((glide) => glide.stop());
    };
  }, [target, travel, still, width, x]);

  const sliding = !still && travel !== 0 && previous && previous !== departed;

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          aria-hidden
          initial={still ? false : BUBBLE}
          animate={SHOWN}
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
              onAnimationComplete={() => setDeparted(previous)}
              transition={GLIDE}
              className={`absolute inset-0 justify-center ${LABEL}`}
            >
              {previous.label}
            </motion.span>
          )}
          <motion.span key={target.id} initial={sliding ? away(1) : false} animate={HERE} transition={GLIDE} className={LABEL}>
            <span ref={label} className={LABEL}>
              {target.label}
            </span>
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
