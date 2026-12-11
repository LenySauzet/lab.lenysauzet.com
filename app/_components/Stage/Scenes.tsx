'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState, type ReactNode } from 'react';

import { useCurrent } from '@/hooks/use-current';

const PULL = { duration: 0.55, ease: [0.22, 0.61, 0.36, 1] } as const;
const SHARP = { opacity: 1, scale: 1, filter: 'blur(0px)' };
const SOFT = { scale: 1.015, filter: 'blur(14px)' };
const ARRIVING = { scale: 1.03, filter: 'blur(6px)' };

interface Layer {
  key: number;
  id: string;
  node: ReactNode;
}

export function Scenes({ id, children }: { id: string; children: ReactNode }) {
  const still = useReducedMotion();
  const drawn = useCurrent((state) => state.drawn);
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, id, node: children }]);
  const top = layers[layers.length - 1];
  if (top.id !== id) setLayers([...layers, { key: top.key + 1, id, node: children }]);

  const arrived = drawn === top.id;
  return layers.map((layer, index) => {
    const current = index === layers.length - 1;
    const leaving = !current && arrived;
    return (
      <motion.div
        key={layer.key}
        aria-hidden={current ? undefined : true}
        inert={!current}
        className="absolute inset-0"
        style={{ zIndex: current ? 0 : 1 }}
        initial={layer.key === 0 || still ? false : ARRIVING}
        animate={leaving ? { ...SOFT, opacity: 0 } : current && !arrived ? ARRIVING : SHARP}
        transition={still ? { duration: 0 } : PULL}
        onAnimationComplete={() => leaving && setLayers((all) => all.filter((each) => each.key !== layer.key))}
      >
        {current ? children : layer.node}
      </motion.div>
    );
  });
}
