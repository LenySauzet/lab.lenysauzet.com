'use client';

import { motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { mediaOf } from '@/lib/cdn';
import type { Entry } from '@/lib/experiments/types';
import { cn } from '@/lib/utils';

const OFFSET = { x: 14, y: 14 };
const FOLLOW = 22;
const FADE = { duration: 0.18, ease: 'easeOut' } as const;
const AT_ONCE = { duration: 0 } as const;

interface Layer {
  entry: Entry;
  ready: boolean;
}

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
  const [missing, setMissing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const media = mediaOf(entry.slug);

  if (missing) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-card p-4 text-center font-mono text-[0.6875rem] tracking-wider text-subtle-foreground uppercase">
        {entry.meta.title}
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <Image
        src={media.poster}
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
        src={media.video}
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
  const still = Boolean(useReducedMotion());
  const [played, setPlayed] = useState<ReadonlySet<string>>(new Set());
  const [layers, setLayers] = useState<Layer[]>([]);
  const shown = Boolean(pointed);
  const top = layers.at(-1);
  if (pointed && pointed !== top?.entry) {
    const kept = layers.find((layer) => layer.entry === pointed)?.ready ?? false;
    const behind = layers.filter((layer) => layer.ready && layer.entry !== pointed).slice(-1);
    setLayers([...behind, { entry: pointed, ready: kept }]);
  }

  const pointer = useRef<{ x: number; y: number }>(undefined);

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener('pointermove', follow);
    return () => window.removeEventListener('pointermove', follow);
  }, []);

  const visible = layers.length > 0;

  useEffect(() => {
    if (!visible) return;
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
  }, [visible, still]);

  const ready = (entry: Entry) =>
    setLayers((all) => {
      const at = all.findIndex((layer) => layer.entry === entry);
      return at === -1 ? all : [...all.slice(at, at + 1).map((layer) => ({ ...layer, ready: true })), ...all.slice(at + 1)];
    });

  return (
    <motion.div
      ref={node}
      aria-hidden
      initial={false}
      animate={{ opacity: shown && layers.some((layer) => layer.ready) ? 1 : 0 }}
      transition={still ? AT_ONCE : FADE}
      onAnimationComplete={() => !shown && setLayers([])}
      className="pointer-events-none fixed top-0 left-0 z-40 aspect-video w-56 overflow-hidden rounded-lg bg-card shadow-lg"
    >
      {layers.map((layer) => (
        <div key={layer.entry.slug} className={cn('absolute inset-0', !layer.ready && 'opacity-0')}>
          <Frame
            entry={layer.entry}
            played={played.has(layer.entry.slug)}
            onReady={() => ready(layer.entry)}
            onPlayed={() => setPlayed((seen) => (seen.has(layer.entry.slug) ? seen : new Set(seen).add(layer.entry.slug)))}
          />
        </div>
      ))}
      <div className="glass-rim pointer-events-none absolute inset-0 rounded-[inherit]" />
    </motion.div>
  );
}
