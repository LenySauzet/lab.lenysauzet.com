'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE, MORPH } from '@/lib/motion';

const DELAY = 600;
const GAP = 6;
const ROOM = 96;

interface DescribedProps {
  text?: string;
  children: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

export function Described({ text, children, ref }: DescribedProps) {
  const still = usePrefersReducedMotion();
  const [at, setAt] = useState<{ left: number; top?: number; bottom?: number }>();
  const timer = useRef<number>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const hide = () => {
    clearTimeout(timer.current);
    setAt(undefined);
  };
  const show = (node: HTMLElement) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const row = (node.closest('[data-row]') ?? node).getBoundingClientRect();
      setAt(
        row.bottom + ROOM < innerHeight
          ? { left: row.left, top: row.bottom + GAP }
          : { left: row.left, bottom: innerHeight - row.top + GAP },
      );
    }, DELAY);
  };

  return (
    <span
      ref={ref}
      onPointerEnter={text ? (event) => show(event.currentTarget) : undefined}
      onPointerLeave={text ? hide : undefined}
      onPointerDown={text ? hide : undefined}
      className="relative truncate"
    >
      {children}
      {text &&
        createPortal(
          <AnimatePresence>
            {at && (
              <motion.span
                role="tooltip"
                initial={still ? false : MORPH.away}
                animate={MORPH.here}
                exit={still ? undefined : MORPH.away}
                transition={still ? AT_ONCE : MORPH.transition}
                style={at}
                className="pointer-events-none fixed z-50 max-w-60 rounded-md border bg-card px-3 py-2 text-xs leading-relaxed text-muted-foreground"
              >
                {text}
              </motion.span>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </span>
  );
}
