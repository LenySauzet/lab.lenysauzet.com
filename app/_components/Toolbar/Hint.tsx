'use client';

import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE, EASE } from '@/lib/motion';

interface Target {
  id: string;
  label: ReactNode;
  center: number;
  end: boolean;
}

interface Shown {
  target: Target;
  session: number;
  travel: number;
}

const OPEN_DELAY = 400;
const REOPEN_WINDOW = 300;
const CLOSE_GRACE = 120;
const SHIFT = 20;
const BLUR = 'blur(8px)';
const MOVE = { duration: 0.3, ease: EASE } as const;
const SETTLE = { duration: 0.3, ease: [0.16, 1, 0.3, 1] } as const;
const FLASH = { duration: 0.12, ease: 'easeOut' } as const;
const POP = { duration: 0.16, ease: 'easeOut' } as const;

const LABEL: Variants = {
  enter: (travel: number) => ({ x: travel * SHIFT, opacity: 0, filter: BLUR }),
  here: { x: 0, opacity: 1, filter: 'blur(0px)', transition: { ...SETTLE, opacity: FLASH }, transitionEnd: { filter: 'none' } },
  leave: (travel: number) => ({
    x: -travel * SHIFT,
    opacity: 0,
    filter: BLUR,
    transition: { ...SETTLE, opacity: FLASH, filter: FLASH },
  }),
};

const BUBBLE: Variants = {
  closed: { opacity: 0, scale: 0.9, filter: 'blur(4px)' },
  open: { opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
};

function targetOf(id: string, label: ReactNode, node: HTMLElement): Target {
  const right = node.offsetLeft + node.offsetWidth;
  return { id, label, center: node.offsetLeft + node.offsetWidth / 2, end: right >= (node.parentElement?.clientWidth ?? 0) - 8 };
}

export function useHint() {
  const [shown, setShown] = useState<Shown>();
  const current = useRef<Shown>(undefined);
  const closedAt = useRef(0);
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (target: Target) => {
    const was = current.current;
    const next = was
      ? { target, session: was.session, travel: Math.sign(target.center - was.target.center) }
      : { target, session: Date.now(), travel: 0 };
    current.current = next;
    setShown(next);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (current.current) closedAt.current = performance.now();
    current.current = undefined;
    setShown(undefined);
  };

  const on = (id: string, label: ReactNode, play: () => void) => ({
    onPointerEnter: (event: { currentTarget: HTMLElement }) => {
      play();
      clearTimeout(timer.current);
      const target = targetOf(id, label, event.currentTarget);
      const warm = current.current || performance.now() - closedAt.current < REOPEN_WINDOW;
      if (warm) show(target);
      else timer.current = window.setTimeout(() => show(target), OPEN_DELAY);
    },
    onPointerLeave: () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(hide, CLOSE_GRACE);
    },
    onPointerDown: hide,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      clearTimeout(timer.current);
      show(targetOf(id, label, event.currentTarget));
    },
    onBlur: hide,
  });

  return { shown, on };
}

export function Hint({ shown }: { shown?: Shown }) {
  const still = usePrefersReducedMotion();
  const target = shown?.target;

  return (
    <AnimatePresence>
      {shown && target && (
        <div
          key={shown.session}
          aria-hidden
          style={target.end ? { right: 0 } : { left: target.center }}
          className={`pointer-events-none absolute top-full mt-2.5 ${target.end ? '' : '-translate-x-1/2'}`}
        >
          <motion.div
            layout
            variants={BUBBLE}
            initial={still ? false : 'closed'}
            animate="open"
            exit={still ? undefined : 'closed'}
            transition={still ? AT_ONCE : { ...POP, layout: MOVE }}
            style={{ borderRadius: 6 }}
            className={`relative flex h-7 overflow-hidden border bg-card px-3 text-xs whitespace-nowrap text-foreground ${target.end ? 'origin-top-right' : 'origin-top'}`}
          >
            <AnimatePresence mode="popLayout" initial={false} custom={shown.travel}>
              <motion.span
                key={target.id}
                layout="position"
                custom={shown.travel}
                variants={still ? undefined : LABEL}
                initial="enter"
                animate="here"
                exit="leave"
                transition={{ layout: MOVE }}
                className="flex items-center gap-1.5"
              >
                {target.label}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
