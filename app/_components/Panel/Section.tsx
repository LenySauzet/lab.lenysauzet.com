'use client';

import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useId, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE } from '@/lib/motion';
import { cn } from '@/lib/utils';

const FOLD = { duration: 0.35, ease: 'easeOut' } as const;
const CONTENT: Variants = {
  folded: { height: 0, opacity: 0, y: 8, filter: 'blur(8px)' },
  open: { height: 'auto', opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
};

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
    <section className="px-2 py-1.5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="group/section flex h-8 w-full items-center justify-between rounded-md px-2 text-xs text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-1 focus-visible:ring-foreground/30"
      >
        {title}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          className={cn(
            'text-subtle-foreground transition-[color,rotate] duration-200 group-hover/section:text-muted-foreground',
            !open && '-rotate-90',
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            variants={CONTENT}
            initial="folded"
            animate="open"
            exit="folded"
            transition={still ? AT_ONCE : FOLD}
            className="-mx-2 overflow-hidden px-2"
          >
            <div className="flex flex-col gap-1 pt-1 pb-0.5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
