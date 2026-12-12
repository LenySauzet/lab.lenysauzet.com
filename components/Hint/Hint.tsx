'use client';

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  usePresenceData,
  type AnimationPlaybackControls,
  type MotionValue,
  type Variants,
} from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE } from '@/lib/motion';
import { cn } from '@/lib/utils';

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
  key: string;
}

const OPEN_DELAY = 400;
const REOPEN_WINDOW = 300;
const CLOSE_GRACE = 300;
const SHIFT = 28;
const BLUR = 'blur(6px)';
const SPRING = { type: 'spring', stiffness: 400, damping: 31 } as const;
const FOCUS = { duration: 0.3, ease: [0.23, 1, 0.32, 1] } as const;
const FADE = { duration: 0.24, ease: [0.4, 0, 0.6, 1] } as const;
const LABEL = 'flex items-center gap-1.5';

const labelOf = (departure: number): Variants => ({
  enter: { opacity: 0, filter: BLUR },
  here: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { opacity: FOCUS, filter: FOCUS },
    transitionEnd: { filter: 'none' },
  },
  leave: {
    x: -departure * SHIFT,
    opacity: 0,
    filter: BLUR,
    transition: { x: SPRING, opacity: FADE, filter: FADE },
  },
});

const BUBBLE: Variants = {
  closed: { opacity: 0, scale: 0.7 },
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
  const serial = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (target: Target) => {
    const was = current.current;
    if (was?.target.id === target.id) return;
    const key = `${target.id}:${++serial.current}`;
    const next = was
      ? { target, key, session: was.session, travel: Math.sign(target.center - was.target.center) }
      : { target, key, session: serial.current, travel: 0 };
    current.current = next;
    setShown(next);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (current.current) closedAt.current = performance.now();
    current.current = undefined;
    setShown(undefined);
  };

  const release = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(hide, CLOSE_GRACE);
  };

  const on = (id: string, label: ReactNode, play?: () => void) => ({
    onPointerEnter: (event: { currentTarget: HTMLElement }) => {
      play?.();
      clearTimeout(timer.current);
      const target = targetOf(id, label, event.currentTarget);
      const warm = current.current || performance.now() - closedAt.current < REOPEN_WINDOW;
      if (warm) show(target);
      else timer.current = window.setTimeout(() => show(target), OPEN_DELAY);
    },
    onPointerLeave: release,
    onPointerDown: hide,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      clearTimeout(timer.current);
      show(targetOf(id, label, event.currentTarget));
    },
    onBlur: release,
  });

  return { shown, on };
}

type Side = 'below' | 'above';

export function Hint({ shown, side = 'below' }: { shown?: Shown; side?: Side }) {
  const still = usePrefersReducedMotion();

  return (
    <AnimatePresence>{shown && <Bubble key={shown.session} shown={shown} side={side} still={still} />}</AnimatePresence>
  );
}

function Bubble({ shown, side, still }: { shown: Shown; side: Side; still: boolean }) {
  const { target } = shown;
  const bubble = useRef<HTMLDivElement>(null);
  const sizer = useRef<HTMLSpanElement>(null);
  const settled = useRef(0);
  const glides = useRef<AnimationPlaybackControls[]>([]);
  const x = useMotionValue(0);
  const progress = useMotionValue(1);

  useLayoutEffect(() => {
    const node = bubble.current;
    const label = sizer.current;
    if (!node || !label) return;
    const place = (width: number) => Math.min(target.center - width / 2, target.bound - width);
    const from = glides.current.length ? node.offsetWidth : settled.current;
    glides.current.forEach((glide) => glide.stop());
    glides.current = [];
    node.style.width = '';
    const to = node.offsetWidth;
    settled.current = to;
    if (still || !from) {
      x.set(place(to));
    } else {
      node.style.width = `${from}px`;
      const resize = animate(node, { width: [from, to] }, SPRING);
      progress.jump(0);
      glides.current = [resize, animate(x, place(to), SPRING), animate(progress, 1, SPRING)];
      resize.finished.then(() => {
        if (!glides.current.includes(resize)) return;
        glides.current = [];
        node.style.width = '';
      });
    }
    const refit = new ResizeObserver(() => {
      if (glides.current.length) return;
      settled.current = node.offsetWidth;
      x.set(place(settled.current));
    });
    refit.observe(label);
    return () => refit.disconnect();
  }, [shown.key, target, still, x, progress]);

  useEffect(() => () => glides.current.forEach((glide) => glide.stop()), []);

  return (
    <motion.div
      aria-hidden
      style={{ x }}
      className={cn('pointer-events-none absolute left-0 z-10', side === 'below' ? 'top-full mt-2.5' : 'bottom-full mb-2.5')}
    >
      <motion.div
        ref={bubble}
        variants={BUBBLE}
        initial={still ? false : 'closed'}
        animate="open"
        exit={still ? undefined : 'closed'}
        transition={still ? AT_ONCE : SPRING}
        className={cn(
          'relative flex h-7 overflow-hidden rounded-md border bg-card px-3 text-xs whitespace-nowrap text-foreground',
          side === 'below' ? 'origin-top' : 'origin-bottom',
        )}
      >
        <span ref={sizer} className={`invisible ${LABEL}`}>
          {target.label}
        </span>
        <AnimatePresence initial={false} custom={shown.travel}>
          <Label key={shown.key} travel={shown.travel} progress={progress} still={still}>
            {target.label}
          </Label>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

interface LabelProps {
  travel: number;
  progress: MotionValue<number>;
  still: boolean;
  children: ReactNode;
}

function Label({ travel, progress, still, children }: LabelProps) {
  const present = useIsPresent();
  const leaving: number = usePresenceData() ?? 0;
  const [departure, setDeparture] = useState<number>();
  if (!present && departure === undefined) setDeparture(leaving);
  const arrival = useMotionValue(still ? 0 : travel * SHIFT);

  useLayoutEffect(() => {
    if (!present || still) return;
    return progress.on('change', (done) => arrival.set(travel * SHIFT * (1 - done)));
  }, [present, still, travel, progress, arrival]);

  return (
    <motion.span style={{ x: arrival }} className={`absolute inset-y-0 left-1/2 -translate-x-1/2 ${LABEL}`}>
      <motion.span
        variants={still ? undefined : labelOf(departure ?? leaving)}
        initial="enter"
        animate="here"
        exit="leave"
        transition={still ? AT_ONCE : undefined}
        className={LABEL}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
