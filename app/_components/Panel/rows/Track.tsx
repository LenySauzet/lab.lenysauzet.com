'use client';

import type { Slider } from '@lab/kit';
import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { FOLLOW_SPRING } from '@/lib/motion';
import { formatValue, fractionOf, nudge, scrub } from '@/lib/panel/controls';
import { collides, dotsOf, giveOf, gripAt, leanOf, stepsOf, type Span } from '@/lib/panel/track';
import { clamp, cn } from '@/lib/utils';

import { Described } from './Described';
import { ROW, VALUE } from './row';

const GIVE_SPRING = { stiffness: 300, damping: 14, mass: 0.6 };
const SQUASH = 1.5;
const STEPS: Record<string, -1 | 1> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

interface TrackProps {
  label: string;
  description?: string;
  value: number;
  control: Pick<Slider, 'kind' | 'min' | 'max' | 'step' | 'unit' | 'default'>;
  onChange: (value: number) => void;
}

export function Track({ label, description, value, control, onChange }: TrackProps) {
  const still = usePrefersReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const spans = useRef<Span[]>([]);
  const drag = useRef<{ left: number; width: number; raw: number }>(undefined);
  const [dragging, setDragging] = useState(false);
  const [clear, setClear] = useState(false);
  const [dots, setDots] = useState<number[]>([]);

  const fraction = clamp(fractionOf(value, control), 0, 1);
  const steps = stepsOf(control.min, control.max, control.step);
  const text = formatValue(control as Slider, value);

  const width = useMotionValue(0);
  const fill = useSpring(fraction, FOLLOW_SPRING);
  const fillWidth = useTransform(fill, (at) => `${at * 100}%`);
  const gripX = useTransform([fill, width], ([at, w]: number[]) => gripAt(at, w));
  const side = useRef(1);
  const give = useSpring(0, GIVE_SPRING);
  const scaleX = useTransform([give, width], ([px, w]: number[]) => (w ? 1 + (px * side.current) / w : 1));
  const scaleY = useTransform(scaleX, (scale) => 1 - (scale - 1) * SQUASH);
  const transformOrigin = useTransform(give, () => (side.current < 0 ? 'right center' : 'left center'));

  const settle = useCallback(() => {
    const target = drag.current && steps ? leanOf(drag.current.raw, fraction, 1 / steps) : fraction;
    if (still) fill.jump(target);
    else fill.set(target);
  }, [fill, fraction, steps, still]);

  useEffect(settle, [settle]);

  const place = useCallback(
    (at: number) => {
      const x = gripAt(at, width.get());
      setClear(width.get() > 0 && !spans.current.some((span) => collides(x, span)));
    },
    [width],
  );
  useMotionValueEvent(fill, 'change', place);

  useLayoutEffect(() => {
    const node = row.current;
    if (!node) return;
    const measure = () => {
      const box = node.getBoundingClientRect();
      spans.current = [name.current, readout.current].map((part) => {
        const rect = part?.getBoundingClientRect();
        return rect ? ([rect.left - box.left, rect.right - box.left] as const) : ([0, 0] as const);
      });
      width.set(node.offsetWidth);
      place(fill.get());
      const next = dotsOf(steps, node.offsetWidth, spans.current);
      setDots((was) => (was.length === next.length && was.every((dot, index) => dot === next[index]) ? was : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [fill, place, steps, text, width]);

  const key = (event: KeyboardEvent) => {
    const direction = STEPS[event.key];
    if (direction) onChange(nudge(value, control, direction, event.shiftKey));
    else if (event.key === 'Home') onChange(control.min);
    else if (event.key === 'End') onChange(control.max);
    else return;
    event.preventDefault();
  };

  const release = () => {
    drag.current = undefined;
    setDragging(false);
    give.set(0);
    settle();
  };

  return (
    <motion.div
      ref={row}
      data-row
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={control.min}
      aria-valuemax={control.max}
      aria-valuenow={value}
      aria-valuetext={text}
      data-dragging={dragging || undefined}
      onKeyDown={key}
      onDoubleClick={() => onChange(control.default)}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const box = event.currentTarget.getBoundingClientRect();
        const held = { left: box.left, width: box.width, raw: (event.clientX - box.left) / box.width };
        drag.current = held;
        setDragging(true);
        onChange(scrub(control.min, event.clientX - held.left, held.width, control));
      }}
      onPointerMove={(event) => {
        const held = drag.current;
        if (!held) return;
        const at = event.clientX - held.left;
        held.raw = at / held.width;
        if (!still) {
          const stretch = giveOf(held.raw, held.width);
          if (stretch) side.current = Math.sign(stretch);
          give.set(stretch);
        }
        onChange(scrub(control.min, at, held.width, control));
        settle();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      style={{ scaleX, scaleY, transformOrigin }}
      className={cn(
        ROW,
        'cursor-grab touch-none data-dragging:cursor-grabbing data-dragging:bg-foreground/[0.06] data-dragging:text-foreground/90',
      )}
    >
      <motion.span
        aria-hidden
        style={{ width: fillWidth }}
        className="absolute inset-y-0 left-0 rounded-md bg-foreground/[0.07] transition-colors duration-200 group-hover/row:bg-foreground/[0.09]"
      />
      {dots.map((dot) => (
        <span
          key={dot}
          aria-hidden
          style={{ left: `${dot * 100}%` }}
          className={cn(
            'absolute top-1/2 size-[3px] -translate-1/2 rounded-full bg-foreground/25 transition-opacity duration-150',
            Math.abs(dot - fraction) < 0.001 && 'opacity-0',
          )}
        />
      ))}
      <motion.span
        aria-hidden
        style={{ x: gripX }}
        className={cn(
          'absolute top-1/2 left-0 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-foreground/50 transition-[opacity,scale] duration-200',
          clear
            ? 'scale-y-75 opacity-40 group-hover/row:scale-y-100 group-hover/row:opacity-100 group-data-dragging/row:scale-y-100 group-data-dragging/row:opacity-100'
            : 'opacity-0',
        )}
      />
      <Described ref={name} text={description}>
        {label}
      </Described>
      <span ref={readout} className={VALUE}>
        {text}
      </span>
    </motion.div>
  );
}
