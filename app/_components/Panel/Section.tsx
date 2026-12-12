'use client';

import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE, EASE } from '@/lib/motion';
import { cn } from '@/lib/utils';

const FOLD = { duration: 0.28, ease: EASE } as const;

interface SectionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function Section({ title, open, onToggle, children }: SectionProps) {
  const still = usePrefersReducedMotion();
  const id = useId();
  return (
    <section className="px-2 py-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex h-8 w-full cursor-pointer items-center justify-between rounded-md px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {title}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          className={cn('text-subtle-foreground transition-transform duration-200', !open && '-rotate-90')}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={still ? AT_ONCE : FOLD}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1 pt-1 pb-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
