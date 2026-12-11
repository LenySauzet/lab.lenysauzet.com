'use client';

import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { mediaOf } from '@/lib/cdn';
import type { Entry } from '@/lib/experiments/types';
import { cn } from '@/lib/utils';

const OFFSET = { x: 40, y: -64 };
const SMOOTHING = 0.2;

export function Thumbnail({ entry }: { entry: Entry | undefined }) {
  const node = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();
  const [missing, setMissing] = useState<string>();

  useEffect(() => {
    let target: { x: number; y: number } | undefined;
    let at: { x: number; y: number } | undefined;
    let frame = 0;

    const draw = () => {
      if (target && node.current) {
        at = !at || still ? target : { x: at.x + (target.x - at.x) * SMOOTHING, y: at.y + (target.y - at.y) * SMOOTHING };
        node.current.style.translate = `${at.x + OFFSET.x}px ${at.y + OFFSET.y}px`;
      }
      frame = requestAnimationFrame(draw);
    };
    const follow = (event: PointerEvent) => {
      target = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener('pointermove', follow);
    frame = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('pointermove', follow);
      cancelAnimationFrame(frame);
    };
  }, [still]);

  const media = entry && mediaOf(entry.slug);

  return (
    <div
      ref={node}
      aria-hidden
      className={cn(
        'glass-rim pointer-events-none fixed top-0 left-0 z-40 aspect-video w-56 overflow-hidden rounded-lg bg-card shadow-lg',
        entry ? 'opacity-100 transition-opacity duration-150 motion-reduce:transition-none' : 'opacity-0',
      )}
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
    </div>
  );
}
