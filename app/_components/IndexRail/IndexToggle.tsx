'use client';

import { LayoutLeftIcon, PanelLeftDashedIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';

import { useIndexShown } from '@/hooks/use-index-shown';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

const SWAP = { duration: 0.18, ease: 'easeOut' } as const;

export function IndexToggle() {
  const [shown, setShown] = useIndexShown();
  const still = usePrefersReducedMotion();
  return (
    <button
      type="button"
      aria-label={shown ? 'Hide the index' : 'Show the index'}
      aria-pressed={shown}
      onClick={() => setShown(!shown)}
      className="pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-full text-ink-muted outline-none transition-[scale,color] duration-150 ease-out hover:scale-115 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={shown ? 'shown' : 'hidden'}
          initial={still ? false : { opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={still ? undefined : { opacity: 0, scale: 0.6, filter: 'blur(3px)' }}
          transition={SWAP}
          className="grid"
        >
          <HugeiconsIcon icon={shown ? LayoutLeftIcon : PanelLeftDashedIcon} strokeWidth={1.75} className="size-4" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
