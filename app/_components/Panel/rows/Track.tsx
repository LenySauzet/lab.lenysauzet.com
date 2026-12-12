'use client';

import type { Slider } from '@lab/kit';
import { useRef, type KeyboardEvent } from 'react';

import { formatValue, fractionOf, nudge, scrub } from '@/lib/panel/controls';
import { cn } from '@/lib/utils';

import { ROW, VALUE } from './row';

interface TrackProps {
  label: string;
  value: number;
  control: Pick<Slider, 'kind' | 'min' | 'max' | 'step' | 'unit' | 'default'>;
  onChange: (value: number) => void;
}

const STEPS: Record<string, -1 | 1> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

export function Track({ label, value, control, onChange }: TrackProps) {
  const drag = useRef<{ x: number; from: number }>(undefined);
  const fraction = Math.min(1, Math.max(0, fractionOf(value, control)));

  const key = (event: KeyboardEvent) => {
    const direction = STEPS[event.key];
    if (direction) onChange(nudge(value, control, direction, event.shiftKey));
    else if (event.key === 'Home') onChange(control.min);
    else if (event.key === 'End') onChange(control.max);
    else return;
    event.preventDefault();
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={control.min}
      aria-valuemax={control.max}
      aria-valuenow={value}
      aria-valuetext={formatValue(control as Slider, value)}
      onKeyDown={key}
      onDoubleClick={() => onChange(control.default)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, from: value };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        onChange(scrub(drag.current.from, event.clientX - drag.current.x, event.currentTarget.clientWidth, control));
      }}
      onPointerUp={() => (drag.current = undefined)}
      onPointerCancel={() => (drag.current = undefined)}
      className={cn(ROW, 'cursor-ew-resize touch-none')}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 bg-foreground/[0.07]" style={{ width: `${fraction * 100}%` }}>
        <span className="absolute inset-y-2 right-0 w-px bg-foreground/40" />
      </span>
      <span className="relative truncate">{label}</span>
      <span className={VALUE}>{formatValue(control as Slider, value)}</span>
    </div>
  );
}
