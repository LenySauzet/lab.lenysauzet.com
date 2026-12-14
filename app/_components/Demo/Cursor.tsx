'use client';

import { useImperativeHandle, useRef, useState, type Ref } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import type { Cursor as CursorState } from '@/lib/demo/play';
import type { Shape } from '@/lib/demo/shape';
import { cn } from '@/lib/utils';

import { MARKS } from './shapes';

const GHOSTS = 3;
const TILT = 14;
const TILT_PER_SPEED = 0.012;
const BLUR_FROM = 600;
const EASE = 0.25;

export interface CursorHandle {
  draw: (cursor: CursorState) => void;
}

function Marks({ shape: current, fresh }: { shape: Shape; fresh?: boolean }) {
  return (Object.entries(MARKS) as [Shape, (typeof MARKS)[Shape]][]).map(([shape, { box, hotspot, scale = 1, layers }]) => (
    <svg
      key={shape}
      data-active={shape === current || undefined}
      width={box.width * scale}
      height={box.height * scale}
      viewBox={`0 0 ${box.width} ${box.height}`}
      overflow="visible"
      style={{
        translate: `${-hotspot.x * scale}px ${-hotspot.y * scale}px`,
        transformOrigin: `${hotspot.x * scale}px ${hotspot.y * scale}px`,
      }}
      className={cn(
        'absolute top-0 left-0 opacity-0 data-active:opacity-100',
        fresh &&
          'scale-50 blur-[2px] transition-[opacity,scale,filter] duration-150 ease-out data-active:scale-100 data-active:blur-none motion-reduce:transition-none',
      )}
    >
      {layers.map(({ tone, d, rim }, index) => (
        <path
          key={index}
          d={d}
          fillRule="evenodd"
          strokeWidth={rim}
          strokeLinejoin="round"
          className={tone === 'paper' ? cn('fill-white', rim && 'stroke-white') : cn('fill-primary', rim && 'stroke-primary')}
        />
      ))}
    </svg>
  ));
}

export function Cursor({ shown, ref }: { shown: boolean; ref: Ref<CursorHandle> }) {
  const still = usePrefersReducedMotion();
  const ink = useRef<HTMLDivElement>(null);
  const pose = useRef<HTMLDivElement>(null);
  const ghosts = useRef<(HTMLDivElement | null)[]>([]);
  const trail = useRef<{ x: number; y: number }[]>([]);
  const motion = useRef({ x: 0, y: 0, time: 0, tilt: 0 });
  const [shape, setShape] = useState<Shape>('arrow');
  const [pressed, setPressed] = useState(false);

  useImperativeHandle(ref, () => ({
    draw: ({ at, shape: next, pressed: down }) => {
      const now = performance.now();
      const last = motion.current;
      const elapsed = Math.max(now - last.time, 1) / 1000;
      const vx = last.time ? (at.x - last.x) / elapsed : 0;
      const vy = last.time ? (at.y - last.y) / elapsed : 0;
      const tilt = still ? 0 : last.tilt + (Math.max(-TILT, Math.min(TILT, vx * TILT_PER_SPEED)) - last.tilt) * EASE;
      motion.current = { x: at.x, y: at.y, time: now, tilt };

      setShape(next);
      setPressed(down);
      if (ink.current) ink.current.style.translate = `${at.x}px ${at.y}px`;
      if (pose.current) pose.current.style.rotate = `${tilt}deg`;

      const speed = Math.hypot(vx, vy);
      trail.current = [{ x: at.x, y: at.y }, ...trail.current].slice(0, GHOSTS + 1);
      ghosts.current.forEach((ghost, index) => {
        const point = trail.current[index + 1];
        if (!ghost || !point) return;
        ghost.style.translate = `${point.x}px ${point.y}px`;
        ghost.style.rotate = `${tilt}deg`;
        ghost.style.opacity = still ? '0' : String(Math.min(1, Math.max(0, speed - BLUR_FROM) / 2000) * (0.3 - index * 0.08));
      });
    },
  }));

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none fixed inset-0 z-50 opacity-0 transition-opacity duration-300 motion-reduce:transition-none',
        shown && 'opacity-100',
      )}
    >
      {Array.from({ length: GHOSTS }, (_, index) => (
        <div
          key={index}
          ref={(ghost) => {
            ghosts.current[index] = ghost;
          }}
          className="absolute top-0 left-0 opacity-0 blur-[1.5px] will-change-[translate]"
        >
          <Marks shape={shape} />
        </div>
      ))}
      <div ref={ink} className="absolute top-0 left-0 will-change-[translate]">
        <div
          ref={pose}
          style={{ scale: pressed ? 0.86 : 1 }}
          className="drop-shadow-md transition-[scale] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
        >
          <Marks shape={shape} fresh />
        </div>
      </div>
    </div>
  );
}
