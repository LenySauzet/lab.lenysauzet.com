'use client';

import { motion, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const BLUR = 6;

const TITLE =
  'font-mono text-[0.6875rem] tracking-wider whitespace-nowrap uppercase [text-shadow:0_0_5px_var(--ink-halo),0_0_10px_var(--ink-halo),0_0_18px_var(--ink-halo)]';

export function Title({ shown, children, className }: { shown: MotionValue<number>; children: ReactNode; className?: string }) {
  // `none` at both ends, or every title holds a composited layer for good.
  const blurred = useTransform(shown, (value) => (value <= 0 || value >= 1 ? 'none' : `blur(${(1 - value) * BLUR}px)`));
  return (
    <motion.span data-title style={{ opacity: shown, filter: blurred }} className={cn(TITLE, className)}>
      {children}
    </motion.span>
  );
}

interface RowProps {
  top: number;
  shown: MotionValue<number>;
  tick: string;
  children: ReactNode;
}

export function Row({ top, shown, tick, children }: RowProps) {
  return (
    <div style={{ top }} className="absolute left-0 flex -translate-y-1/2 items-center gap-3 pl-5">
      <span className={cn('h-px shrink-0', tick)} />
      <Title shown={shown}>{children}</Title>
    </div>
  );
}

interface EntryRowProps {
  href: string;
  top: number;
  shown: MotionValue<number>;
  here: boolean;
  pointed: boolean;
  nested: boolean;
  live: boolean;
  badge?: ReactNode;
  onPoint: (pointed: boolean) => void;
  children: ReactNode;
}

export function EntryRow({ href, top, shown, here, pointed, nested, live, badge, onPoint, children }: EntryRowProps) {
  return (
    <Link
      href={href}
      aria-current={here ? 'page' : undefined}
      style={{ top }}
      onPointerEnter={() => onPoint(true)}
      onPointerLeave={() => onPoint(false)}
      onFocus={() => onPoint(true)}
      onBlur={() => onPoint(false)}
      className={cn(
        'absolute left-0 flex h-7 -translate-y-1/2 items-center gap-3 rounded-sm pr-3 pl-5 outline-none focus-visible:ring-2 focus-visible:ring-ring',
        live ? 'pointer-events-auto' : 'pointer-events-none',
      )}
    >
      <span className={cn('h-px shrink-0', nested ? 'w-3' : 'w-4', here ? 'bg-primary' : 'bg-ink-muted')} />
      <Title
        shown={shown}
        className={cn(
          'flex items-center gap-2 transition-[translate] duration-200 motion-reduce:transition-none',
          here || pointed ? 'text-primary' : 'text-ink',
          pointed && 'translate-x-1',
        )}
      >
        {children}
        {badge}
      </Title>
    </Link>
  );
}
