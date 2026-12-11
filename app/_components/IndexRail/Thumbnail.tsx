'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { mediaOf } from '@/lib/cdn';
import type { Entry } from '@/lib/experiments/types';

const OFFSET = { x: 14, y: 14 };
const FOLLOW = 14;
const FADE = { duration: 0.18, ease: 'easeOut' } as const;
const AT_ONCE = { duration: 0 } as const;

export function Thumbnail({ entry: pointed }: { entry: Entry | undefined }) {
  const node = useRef<HTMLDivElement>(null);
  const still = Boolean(useReducedMotion());
  const [missing, setMissing] = useState<string>();
  const [entry, setEntry] = useState(pointed);
  const shown = Boolean(pointed);
  if (pointed && pointed !== entry) setEntry(pointed);

  const pointer = useRef<{ x: number; y: number }>(undefined);

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener('pointermove', follow);
    return () => window.removeEventListener('pointermove', follow);
  }, []);

  useEffect(() => {
    if (!shown) return;
    let at = pointer.current;
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const target = pointer.current;
      const step = 1 - Math.exp(-FOLLOW * Math.min(0.1, (now - last) / 1000));
      last = now;
      if (target && node.current) {
        at = !at || still ? target : { x: at.x + (target.x - at.x) * step, y: at.y + (target.y - at.y) * step };
        node.current.style.translate = `${at.x + OFFSET.x}px ${at.y + OFFSET.y}px`;
      }
      frame = requestAnimationFrame(draw);
    };
    draw(last);
    return () => cancelAnimationFrame(frame);
  }, [shown, still]);

  const media = entry && mediaOf(entry.slug);

  return (
    <motion.div
      ref={node}
      aria-hidden
      initial={false}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={still ? AT_ONCE : FADE}
      onAnimationComplete={() => !shown && setEntry(undefined)}
      className="glass-rim pointer-events-none fixed top-0 left-0 z-40 aspect-video w-56 overflow-hidden rounded-lg bg-card shadow-lg"
    >
      {entry && media && missing !== entry.slug && (
        <video
          key={entry.slug}
          src={media.video}
          poster={media.poster}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setMissing(entry.slug)}
          className="size-full object-cover"
        />
      )}
      {entry && missing === entry.slug && (
        <div className="grid size-full place-items-center p-4 text-center font-mono text-[0.6875rem] tracking-wider text-subtle-foreground uppercase">
          {entry.meta.title}
        </div>
      )}
    </motion.div>
  );
}
