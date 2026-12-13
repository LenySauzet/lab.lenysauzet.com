'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { mediaOf } from '@/lib/cdn';
import type { Entry } from '@/lib/experiments/types';
import { AT_ONCE } from '@/lib/motion';
import { lastPointer } from '@/lib/stage/pointer';
import { cn } from '@/lib/utils';

import { pointAt, readyAt, type Layer } from './thumbnail-layers';

const OFFSET = { x: 24, y: 24 };
const FOLLOW = 90;
const FADE = { duration: 0.18, ease: 'easeOut' } as const;

function Frame({
  entry,
  played,
  onReady,
  onPlayed,
}: {
  entry: Entry;
  played: boolean;
  onReady: () => void;
  onPlayed: () => void;
}) {
  const media = mediaOf(entry.slug);
  const [missing, setMissing] = useState(false);
  const [playing, setPlaying] = useState(false);

  if (missing || !media) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-card p-4 text-center font-mono text-[0.6875rem] tracking-wider text-subtle-foreground uppercase">
        {entry.meta.title}
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <Image
        src={media.thumbnail}
        alt=""
        fill
        unoptimized
        onLoad={onReady}
        onError={() => {
          setMissing(true);
          onReady();
        }}
        className={cn(
          'object-cover transition-[filter,scale] duration-500 ease-out motion-reduce:transition-none',
          !played && 'scale-105 blur-md',
        )}
      />
      <video
        src={media.preview}
        autoPlay
        muted
        loop
        playsInline
        onLoadedData={() => {
          setPlaying(true);
          onPlayed();
        }}
        className={cn('absolute inset-0 size-full object-cover', !playing && 'opacity-0')}
      />
    </div>
  );
}

export function Thumbnail({ entry: pointed }: { entry: Entry | undefined }) {
  const node = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();
  const [played, setPlayed] = useState<ReadonlySet<string>>(new Set());
  const [layers, setLayers] = useState<Layer<Entry>[]>([]);
  const shown = Boolean(pointed);
  const next = pointAt(layers, pointed);
  if (next !== layers) setLayers(next);

  const visible = layers.length > 0;
  const isReady = (layer: Layer<Entry>) => layer.ready || !mediaOf(layer.entry.slug);

  useEffect(() => {
    if (!visible) return;
    let at = lastPointer();
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const target = lastPointer();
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
  }, [visible, still]);

  return (
    <motion.div
      ref={node}
      aria-hidden
      initial={false}
      animate={{ opacity: shown && layers.some(isReady) ? 1 : 0 }}
      transition={still ? AT_ONCE : FADE}
      onAnimationComplete={() => !shown && setLayers([])}
      className="pointer-events-none fixed top-0 left-0 z-40 aspect-video w-56 overflow-hidden rounded-lg bg-card shadow-lg"
    >
      {layers.map((layer) => (
        <div key={layer.entry.slug} className={cn('absolute inset-0', !isReady(layer) && 'opacity-0')}>
          <Frame
            entry={layer.entry}
            played={played.has(layer.entry.slug)}
            onReady={() => setLayers((all) => readyAt(all, layer.entry))}
            onPlayed={() => setPlayed((seen) => (seen.has(layer.entry.slug) ? seen : new Set(seen).add(layer.entry.slug)))}
          />
        </div>
      ))}
      <div className="glass-rim pointer-events-none absolute inset-0 rounded-[inherit]" />
    </motion.div>
  );
}
