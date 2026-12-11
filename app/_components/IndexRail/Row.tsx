'use client';

import { motion, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const BLUR = 6;
const EASE = 'transition-[width,background-color,color,translate] duration-300 ease-out motion-reduce:transition-none';

export const TITLE =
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

export function Tick({ className }: { className?: string }) {
  return <span aria-hidden className={cn('h-px w-3 shrink-0 bg-ink-faint', EASE, className)} />;
}

export function Gap({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex h-3.5 items-center pl-5', className)}>
      <Tick className="w-1.5" />
    </span>
  );
}

export function CollectionRow({ shown, children }: { shown: MotionValue<number>; children: ReactNode }) {
  return (
    <div>
      <div className="flex h-3.5 items-center gap-3 pl-5">
        <Tick className="w-4 bg-ink" />
        <Title shown={shown} className="text-ink">
          {children}
        </Title>
      </div>
      <Gap />
    </div>
  );
}

interface EntryRowProps {
  href: string;
  shown: MotionValue<number>;
  here: boolean;
  live: boolean;
  badge?: ReactNode;
  onPoint: (pointed: boolean) => void;
  onSelect: () => void;
  children: ReactNode;
}

export function EntryRow({ href, shown, here, live, badge, onPoint, onSelect, children }: EntryRowProps) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={here ? 'page' : undefined}
      tabIndex={live ? undefined : -1}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        onSelect();
      }}
      onPointerEnter={() => onPoint(true)}
      onPointerLeave={() => onPoint(false)}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && onPoint(true)}
      onBlur={() => onPoint(false)}
      className={cn(
        'group/entry block w-full rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
        live ? 'pointer-events-auto' : 'pointer-events-none',
      )}
    >
      <span className="flex h-3.5 items-center gap-3 pl-5">
        <Tick className={cn(here && 'w-5 bg-primary')} />
        <Title
          shown={shown}
          className={cn(
            'ml-1 flex items-center gap-2',
            EASE,
            here ? 'translate-x-1 text-primary' : 'text-ink-muted group-hover/entry:translate-x-1 group-hover/entry:text-primary',
          )}
        >
          {children}
          {badge}
        </Title>
      </span>
      <Gap className="group-last/entry:hidden" />
    </Link>
  );
}
