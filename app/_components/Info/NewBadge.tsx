'use client';

import { motion } from 'motion/react';

import { Badge } from '@/components/ui/badge';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { AT_ONCE } from '@/lib/motion';

const LABEL = 'New';
const HOLD = 1;

export function NewBadge() {
  const still = usePrefersReducedMotion();

  const badge = {
    hidden: { opacity: 0, filter: 'blur(8px)' },
    visible: { opacity: 1, filter: 'blur(0px)', transition: still ? AT_ONCE : { delay: HOLD, duration: 0.55 } },
  };
  const sweep = {
    hidden: {},
    visible: { transition: still ? AT_ONCE : { delayChildren: HOLD, staggerChildren: 0.05 } },
  };
  const letter = {
    hidden: { opacity: 0, filter: 'blur(6px)' },
    visible: { opacity: 1, filter: 'blur(0px)', transition: still ? AT_ONCE : { duration: 0.45 } },
  };

  return (
    <motion.span variants={badge} initial="hidden" animate="visible" className="inline-flex">
      <Badge>
        <span className="sr-only">{LABEL}</span>
        <motion.span aria-hidden variants={sweep}>
          {[...LABEL].map((character, index) => (
            <motion.span key={index} variants={letter} className="inline-block">
              {character}
            </motion.span>
          ))}
        </motion.span>
      </Badge>
    </motion.span>
  );
}
