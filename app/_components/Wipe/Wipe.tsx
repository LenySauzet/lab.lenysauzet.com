'use client';

import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type Direction = 'up' | 'down';

const FEATHER = 35;
const SWEEP = { duration: 0.9, ease: [0.65, 0, 0.35, 1] } as const;

interface Entry {
  key: number;
  id: string;
  node: ReactNode;
  direction: Direction;
}

interface WipeProps {
  id: string;
  directionOf: (from: string, to: string) => Direction;
  held?: boolean;
  className?: string;
  children: ReactNode;
}

export function Wipe({ id, directionOf, held = false, className, children }: WipeProps) {
  const [entries, setEntries] = useState<Entry[]>([{ key: 0, id, node: children, direction: 'up' }]);
  const top = entries[entries.length - 1];
  if (top.id !== id) {
    setEntries([...entries, { key: top.key + 1, id, node: children, direction: directionOf(top.id, id) }]);
  }

  return (
    <div className={cn('relative', className)}>
      {entries.map((entry, index) => {
        const current = index === entries.length - 1;
        return (
          <Layer
            key={entry.key}
            leaving={current ? undefined : (entries[index + 1]?.direction ?? 'up')}
            held={held}
            onDone={() => setEntries((all) => all.filter((each) => each.key !== entry.key))}
          >
            {current ? children : entry.node}
          </Layer>
        );
      })}
    </div>
  );
}

interface LayerProps {
  leaving?: Direction;
  held: boolean;
  onDone: () => void;
  children: ReactNode;
}

function Layer({ leaving, held, onDone, children }: LayerProps) {
  const still = useReducedMotion();
  const done = useRef(onDone);
  const progress = useMotionValue(0);
  const edge = useTransform(progress, (value) => value * (100 + FEATHER));
  const trail = useTransform(edge, (value) => value - FEATHER);
  const mask = useMotionTemplate`linear-gradient(${leaving === 'down' ? 'to bottom' : 'to top'}, transparent ${trail}%, black ${edge}%)`;

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!leaving || held) return;
    const sweep = animate(progress, 1, { ...(still ? { duration: 0 } : SWEEP), onComplete: () => done.current() });
    return () => sweep.stop();
  }, [leaving, held, still, progress]);

  return (
    <motion.div
      aria-hidden={leaving ? true : undefined}
      inert={!!leaving}
      className={cn('absolute inset-0', leaving && 'z-10')}
      style={leaving ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
    >
      {children}
    </motion.div>
  );
}
