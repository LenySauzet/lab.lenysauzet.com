import type { ExperimentMeta } from '@lab/kit';
import { AnimatePresence, motion } from 'motion/react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { MORPH } from '@/lib/motion';

function Morph({ children, className }: { children: string; className: string }) {
  const still = usePrefersReducedMotion();
  return (
    <motion.span layout={still ? false : 'position'} transition={MORPH.transition} className="relative flex">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={still ? false : MORPH.away}
          animate={MORPH.here}
          exit={still ? undefined : MORPH.away}
          transition={MORPH.transition}
          className={`whitespace-nowrap ${className}`}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

export function Heading({ meta }: { meta: Pick<ExperimentMeta, 'title' | 'collection'> }) {
  return (
    <p className="halo pointer-events-none flex items-baseline gap-3 text-sm">
      <Morph className="font-medium text-ink">{meta.title}</Morph>
      <Morph className="text-ink-muted capitalize">{meta.collection}</Morph>
    </p>
  );
}
