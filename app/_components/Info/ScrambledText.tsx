'use client';

import { useEffect, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=<>?';
const WINDOW = 3;
const STEP = 18;

const scramble = (text: string) =>
  [...text].map((char) => (/\s/.test(char) ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');

interface ScrambledTextProps {
  children: string;
  delay?: number;
  className?: string;
}

export function ScrambledText({ children, delay = 0, className }: ScrambledTextProps) {
  const still = usePrefersReducedMotion();
  const [settled, setSettled] = useState(-1);

  useEffect(() => {
    if (still) return;
    let at = -1;
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        at += 1;
        setSettled(at);
        if (at >= children.length) clearInterval(interval);
      }, STEP);
    }, delay * 1000);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [children, delay, still]);

  const done = still || settled >= children.length;

  return (
    <span className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="relative inline-block">
        <span className="invisible">{children}</span>
        <span suppressHydrationWarning className="absolute inset-0 whitespace-nowrap">
          {done ? children : settled < 0 ? '' : children.slice(0, settled)}
          {!done && settled >= 0 && (
            <span className="text-foreground">{scramble(children.slice(settled, settled + WINDOW))}</span>
          )}
        </span>
      </span>
    </span>
  );
}
