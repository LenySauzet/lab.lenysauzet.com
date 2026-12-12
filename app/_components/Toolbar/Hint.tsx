'use client';

import { AnimatePresence, animate, motion, useMotionValue, type MotionValue, type Variants } from 'motion/react';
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
}

const OPEN_DELAY = 400;
const REOPEN_WINDOW = 300;
const CLOSE_GRACE = 120;
const INSET = 12;
const SHIFT = 40;
const BLUR = 'blur(6px)';
const SPRING = { type: 'spring', stiffness: 400, damping: 31 } as const;
const ARRIVE = { duration: 0.34, ease: [0.25, 0.1, 0.35, 1] } as const;
const DEPART = { duration: 0.13, ease: [0, 0, 0.58, 1] } as const;

const LABEL: Variants = {
  enter: (travel: number) => ({ x: travel * SHIFT, opacity: 0, filter: BLUR }),
  here: { x: 0, opacity: 1, filter: 'blur(0px)', transition: ARRIVE, transitionEnd: { filter: 'none' } },
  leave: (travel: number) => ({ x: -travel * SHIFT, opacity: 0, filter: BLUR, transition: DEPART }),
};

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
          transition={SPRING}
          style={{ x, width }}
          className="pointer-events-none absolute top-full left-0 mt-2.5 h-7 origin-top rounded-md border bg-card text-xs whitespace-nowrap text-foreground"
        >
          <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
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
          </div>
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

  useLayoutEffect(() => {
    const label = node.current;
    if (!label) return;
    let glides: { stop: () => void }[] = [];
    let fitted = 0;
    const fit = () => {
      const width = label.offsetWidth + INSET * 2;
      if (width === fitted) return;
      const x = Math.min(target.center - width / 2, target.bound - width);
      glides.forEach((glide) => glide.stop());
      if (still || !travel || fitted) {
        frameX.set(x);
        frameWidth.set(width);
      } else {
        glides = [animate(frameX, x, SPRING), animate(frameWidth, width, SPRING)];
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
  }, [target, travel, still, frameX, frameWidth]);

  return (
    <motion.span
      ref={node}
      custom={travel}
      variants={still ? undefined : LABEL}
      initial="enter"
      animate="here"
      exit="leave"
      className="absolute inset-y-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5"
    >
      {target.label}
    </motion.span>
  );
}
