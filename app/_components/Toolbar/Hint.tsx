'use client';

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  type AnimationPlaybackControls,
  type MotionValue,
  type Variants,
} from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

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
  departures: Map<string, number>;
}

const OPEN_DELAY = 400;
const REOPEN_WINDOW = 300;
const CLOSE_GRACE = 300;
const SHIFT = 28;
const BLUR = 'blur(6px)';
const SPRING = { type: 'spring', stiffness: 400, damping: 31 } as const;
const FOCUS = { duration: 0.3, ease: [0.23, 1, 0.32, 1] } as const;
const FADE = { duration: 0.24, ease: [0.4, 0, 0.6, 1] } as const;
const INSTANT = { duration: 0 } as const;
const LABEL = 'flex items-center gap-1.5';

const labelOf = (key: string): Variants => ({
  enter: { opacity: 0, filter: BLUR },
  here: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { opacity: FOCUS, filter: FOCUS },
    transitionEnd: { filter: 'none' },
  },
  leave: (departures: Map<string, number>) => ({
    x: -(departures.get(key) ?? 0) * SHIFT,
    opacity: 0,
    filter: BLUR,
    transition: { x: SPRING, opacity: FADE, filter: FADE },
  }),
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
    const travel = was ? Math.sign(target.center - was.target.center) : 0;
    if (was) was.departures.set(was.key, travel);
    const next = was
      ? { target, travel, key, session: was.session, departures: was.departures }
      : { target, travel, key, session: Date.now(), departures: new Map<string, number>() };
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

  return <AnimatePresence>{shown && <Bubble key={shown.session} shown={shown} still={still} />}</AnimatePresence>;
}

function Bubble({ shown, still }: { shown: Shown; still: boolean }) {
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
    <motion.div aria-hidden style={{ x }} className="pointer-events-none absolute top-full left-0 mt-2.5">
      <motion.div
        ref={bubble}
        variants={BUBBLE}
        initial={still ? false : 'closed'}
        animate="open"
        exit={still ? undefined : 'closed'}
        transition={still ? INSTANT : SPRING}
        className="relative flex h-7 origin-top overflow-hidden rounded-md border bg-card px-3 text-xs whitespace-nowrap text-foreground"
      >
        <span ref={sizer} className={`invisible ${LABEL}`}>
          {target.label}
        </span>
        <AnimatePresence initial={false} custom={shown.departures}>
          <Label
            key={shown.key}
            id={shown.key}
            travel={shown.travel}
            progress={progress}
            departures={shown.departures}
            still={still}
          >
            {target.label}
          </Label>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

interface LabelProps {
  id: string;
  travel: number;
  progress: MotionValue<number>;
  departures: Map<string, number>;
  still: boolean;
  children: ReactNode;
}

function Label({ id, travel, progress, departures, still, children }: LabelProps) {
  const present = useIsPresent();
  const arrival = useMotionValue(still ? 0 : travel * SHIFT);

  useLayoutEffect(() => {
    if (!present || still) return;
    return progress.on('change', (done) => arrival.set(travel * SHIFT * (1 - done)));
  }, [present, still, travel, progress, arrival]);

  return (
    <motion.span style={{ x: arrival }} className={`absolute inset-y-0 left-1/2 -translate-x-1/2 ${LABEL}`}>
      <motion.span
        custom={departures}
        variants={still ? undefined : labelOf(id)}
        initial="enter"
        animate="here"
        exit="leave"
        transition={still ? INSTANT : undefined}
        className={LABEL}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
