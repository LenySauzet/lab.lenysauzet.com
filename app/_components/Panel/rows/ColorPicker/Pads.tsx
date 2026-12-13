'use client';

import { motion, useSpring, useTransform } from 'motion/react';
import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { FOLLOW_SPRING } from '@/lib/motion';
import { hexOf, nudgeAlong, nudgeHsv, type Hsva } from '@/lib/panel/color';
import { clamp, cn } from '@/lib/utils';

const THUMB =
  'pointer-events-none absolute size-3.5 -translate-1/2 rounded-full shadow-[0_0_0_2px_white,0_1px_4px_rgb(0_0_0/0.4)]';
const PAD =
  'relative cursor-grab touch-none outline-none data-dragging:cursor-grabbing focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground/40';
export const checker = (size: number) =>
  `repeating-conic-gradient(rgb(128 128 128 / 0.35) 0 25%, transparent 0 50%) 0 0 / ${size}px ${size}px`;
const HUES = 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)';

const toPercent = (fraction: number) => `${fraction * 100}%`;

function useFollow(target: number) {
  const still = usePrefersReducedMotion();
  const at = useSpring(target, FOLLOW_SPRING);
  useEffect(() => {
    if (still) at.jump(target);
    else at.set(target);
  }, [at, still, target]);
  return at;
}

function usePad(onMove: (x: number, y: number) => void) {
  const [dragging, setDragging] = useState(false);
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onMove(clamp((event.clientX - box.left) / box.width, 0, 1), clamp((event.clientY - box.top) / box.height, 0, 1));
  };
  const release = () => setDragging(false);
  return {
    'data-dragging': dragging || undefined,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      move(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => dragging && move(event),
    onPointerUp: release,
    onPointerCancel: release,
  };
}

interface PadProps {
  hsva: Hsva;
  onChange: (hsva: Hsva) => void;
}

export function Plane({ hsva, onChange }: PadProps) {
  const s = useFollow(hsva.s);
  const v = useFollow(hsva.v);
  const left = useTransform(s, toPercent);
  const top = useTransform(v, (at) => toPercent(1 - at));
  const pad = usePad((x, y) => onChange({ ...hsva, s: x, v: 1 - y }));

  const key = (event: KeyboardEvent) => {
    const next = nudgeHsv(hsva, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    onChange(next);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsva.s * 100)}
      aria-valuetext={`Saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
      onKeyDown={key}
      {...pad}
      className={cn(PAD, 'h-36 rounded-md')}
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hsva.h} 100% 50%)`,
      }}
    >
      <motion.span aria-hidden className={THUMB} style={{ left, top, background: hexOf(hsva) }} />
    </div>
  );
}

interface StripProps {
  label: string;
  fraction: number;
  max: number;
  unit?: string;
  background: string;
  thumb: string;
  onChange: (fraction: number) => void;
}

function Strip({ label, fraction, max, unit = '', background, thumb, onChange }: StripProps) {
  const at = useFollow(fraction);
  const left = useTransform(at, toPercent);
  const pad = usePad((x) => onChange(x));
  const value = Math.round(fraction * max);

  const key = (event: KeyboardEvent) => {
    const next = nudgeAlong(value, event.key, event.shiftKey, { max, step: 1 });
    if (next === undefined) return;
    event.preventDefault();
    onChange(next / max);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value}${unit}`}
      onKeyDown={key}
      {...pad}
      className={cn(PAD, 'h-2.5 rounded-full')}
      style={{ background }}
    >
      <motion.span aria-hidden className={cn(THUMB, 'top-1/2')} style={{ left, background: thumb }} />
    </div>
  );
}

export function Hue({ hsva, onChange }: PadProps) {
  return (
    <Strip
      label="Hue"
      fraction={hsva.h / 360}
      max={360}
      background={HUES}
      thumb={`hsl(${hsva.h} 100% 50%)`}
      onChange={(fraction) => onChange({ ...hsva, h: fraction * 360 })}
    />
  );
}

export function Opacity({ hsva, onChange }: PadProps) {
  const solid = hexOf(hsva);
  return (
    <Strip
      label="Opacity"
      fraction={hsva.a}
      max={100}
      unit="%"
      background={`linear-gradient(to right, transparent, ${solid}), ${checker(8)}`}
      thumb={`linear-gradient(${hexOf(hsva, true)}, ${hexOf(hsva, true)}), ${checker(8)}`}
      onChange={(a) => onChange({ ...hsva, a })}
    />
  );
}
