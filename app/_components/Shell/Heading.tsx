import type { ExperimentMeta } from '@lab/kit';
import { motion } from 'motion/react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { MORPH } from '@/lib/motion';

const ARRIVE = { ...MORPH.away, scale: 1 };

export function Heading({ meta }: { meta: Pick<ExperimentMeta, 'title' | 'collection'> }) {
  const still = usePrefersReducedMotion();
  const appear = { initial: still ? false : ARRIVE, animate: MORPH.here, transition: MORPH.transition } as const;
  return (
    <p className="halo pointer-events-none flex items-baseline gap-3 text-sm">
      <motion.span key={meta.title} {...appear} className="font-medium text-ink">
        {meta.title}
      </motion.span>
      <motion.span key={meta.collection} {...appear} className="text-ink-muted capitalize">
        {meta.collection}
      </motion.span>
    </p>
  );
}
