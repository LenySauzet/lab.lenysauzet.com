'use client';

import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue, type Variants } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { EASE } from '@/lib/motion';

interface Target {
  id: string;
  label: ReactNode;
  center: number;
  bound: number;
}

interface Shown {
  target: Target;
  session: number;
  travel: number;
}

const OPEN_DELAY = 400;
const REOPEN_WINDOW = 300;
const CLOSE_GRACE = 120;
const INSET = 12;
const DRIFT = 10;
const BLUR = 'blur(8px)';
const GLIDE = { duration: 0.32, ease: EASE } as const;
const FOCUS = { duration: 0.36, ease: [0.33, 1, 0.68, 1] } as const;
const REVEAL = { duration: 0.2, ease: 'easeOut' } as const;
const VANISH = { duration: 0.1, ease: 'easeOut' } as const;
const POP = { duration: 0.16, ease: 'easeOut' } as const;

const LABEL: Variants = {
  enter: (travel: number) => ({ x: travel * DRIFT, opacity: 0, filter: BLUR }),
  here: { x: 0, opacity: 1, filter: 'blur(0px)', transition: { ...FOCUS, opacity: REVEAL }, transitionEnd: { filter: 'none' } },
  leave: (travel: number) => ({
    x: -travel * DRIFT,
    opacity: 0,
    filter: BLUR,
    transition: { ...FOCUS, opacity: VANISH, filter: VANISH },
  }),
};

const BUBBLE: Variants = {
  closed: { opacity: 0, scale: 0.9 },
  open: { opacity: 1, scale: 1 },
};

function targetOf(id: string, label: ReactNode, node: HTMLElement): Target {
  return { id, label, center: node.offsetLeft + node.offsetWidth / 2, bound: node.parentElement?.clientWidth ?? 0 };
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
  const x = useMotionValue(0);
  const width = useMotionValue(0);

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          key={shown.session}
          aria-hidden
          variants={BUBBLE}
          initial={still ? false : 'closed'}
          animate="open"
          exit={still ? undefined : 'closed'}
          transition={POP}
          style={{ x, width }}
          className="pointer-events-none absolute top-full left-0 mt-2.5 h-7 origin-top overflow-hidden rounded-md border bg-card text-xs whitespace-nowrap text-foreground"
        >
          <AnimatePresence initial={false} custom={shown.travel}>
            <Label
              key={shown.target.id}
              target={shown.target}
              travel={shown.travel}
              frameX={x}
              frameWidth={width}
              still={still}
            />
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface LabelProps {
  target: Target;
  travel: number;
  frameX: MotionValue<number>;
  frameWidth: MotionValue<number>;
  still: boolean;
}

function Label({ target, travel, frameX, frameWidth, still }: LabelProps) {
  const node = useRef<HTMLSpanElement>(null);
  const anchor = useMotionValue(INSET);
  const left = useTransform(() => anchor.get() - frameX.get());

  useLayoutEffect(() => {
    const label = node.current;
    if (!label) return;
    let glides: { stop: () => void }[] = [];
    let fitted = 0;
    const fit = () => {
      const width = label.offsetWidth + INSET * 2;
      if (width === fitted) return;
      const x = Math.min(target.center - width / 2, target.bound - width);
      anchor.set(x + INSET);
      glides.forEach((glide) => glide.stop());
      if (still || !travel || fitted) {
        frameX.set(x);
        frameWidth.set(width);
      } else {
        glides = [animate(frameX, x, GLIDE), animate(frameWidth, width, GLIDE)];
      }
      fitted = width;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(label);
    return () => {
      watch.disconnect();
      glides.forEach((glide) => glide.stop());
    };
  }, [target, travel, still, frameX, frameWidth, anchor]);

  return (
    <motion.span style={{ x: left }} className="absolute inset-y-0 left-0 flex items-center">
      <motion.span
        ref={node}
        custom={travel}
        variants={still ? undefined : LABEL}
        initial="enter"
        animate="here"
        exit="leave"
        className="flex items-center gap-1.5"
      >
        {target.label}
      </motion.span>
    </motion.span>
  );
}
