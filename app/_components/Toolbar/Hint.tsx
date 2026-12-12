'use client';

import { spring } from 'motion';
import { AnimatePresence, animate, motion, type AnimationPlaybackControls, type Variants } from 'motion/react';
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
const GLIDE_CSS = spring({ keyframes: [0, 1], ...SPRING }).toString();

const labelOf = (key: string, arrival: number): Variants => ({
  enter: { x: arrival * SHIFT, opacity: 0, filter: BLUR },
  here: {
    x: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { x: SPRING, opacity: FOCUS, filter: FOCUS },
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
  const settled = useRef(0);
  const glide = useRef<AnimationPlaybackControls>(undefined);

  useLayoutEffect(() => {
    const node = bubble.current;
    if (!node) return;
    const from = glide.current ? node.offsetWidth : settled.current;
    glide.current?.stop();
    glide.current = undefined;
    node.style.width = '';
    const to = node.offsetWidth;
    settled.current = to;
    if (still || !from || from === to) return;
    const run = animate(node, { width: [from, to] }, SPRING);
    glide.current = run;
    run.finished.then(() => {
      if (glide.current !== run) return;
      glide.current = undefined;
      node.style.width = '';
    });
  }, [shown.key, still]);

  useEffect(() => () => glide.current?.stop(), []);

  return (
    <div
      aria-hidden
      style={{
        left: target.center,
        translate: `min(-50%, calc(${target.bound - target.center}px - 100%))`,
        transition: still ? undefined : `left ${GLIDE_CSS}, translate ${GLIDE_CSS}`,
      }}
      className="pointer-events-none absolute top-full mt-2.5"
    >
      <motion.div
        ref={bubble}
        variants={BUBBLE}
        initial={still ? false : 'closed'}
        animate="open"
        exit={still ? undefined : 'closed'}
        transition={still ? INSTANT : SPRING}
        className="relative flex h-7 origin-top justify-center overflow-hidden rounded-md border bg-card px-3 text-xs whitespace-nowrap text-foreground"
      >
        <AnimatePresence mode="popLayout" initial={false} custom={shown.departures}>
          <motion.span
            key={shown.key}
            custom={shown.departures}
            variants={still ? undefined : labelOf(shown.key, shown.travel)}
            initial="enter"
            animate="here"
            exit="leave"
            transition={still ? INSTANT : undefined}
            className="flex items-center gap-1.5"
          >
            {target.label}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
