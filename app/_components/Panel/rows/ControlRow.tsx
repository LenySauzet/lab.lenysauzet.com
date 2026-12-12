'use client';

import { ArrowUpDownIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { Control, ParamStore, Value } from '@lab/kit';

import { useParam } from '@/hooks/use-param';
import { labelOf } from '@/lib/panel/controls';
import { cn } from '@/lib/utils';

import { ROW, VALUE } from './row';
import { Track } from './Track';

interface ControlRowProps {
  store: ParamStore;
  name: string;
  control: Control;
}

export function ControlRow({ store, name, control }: ControlRowProps) {
  const label = labelOf(name, control);
  if (control.kind === 'button') {
    return (
      <button
        type="button"
        onClick={() => store.trigger(name as never)}
        className={cn(ROW, 'cursor-pointer transition-colors hover:bg-foreground/[0.08] hover:text-foreground')}
      >
        {label}
      </button>
    );
  }
  return <ValueRow store={store} name={name} label={label} control={control} />;
}

function ValueRow({
  store,
  name,
  label,
  control,
}: {
  store: ParamStore;
  name: string;
  label: string;
  control: Exclude<Control, { kind: 'button' }>;
}) {
  const value = useParam(store, name);
  const set = (next: Value) => store.set({ [name]: next } as never);

  switch (control.kind) {
    case 'slider':
      return <Track label={label} value={value as number} control={control} onChange={set} />;
    case 'vector2': {
      const [x, y] = value as readonly [number, number];
      const axis = (index: 0 | 1) => ({ ...control, kind: 'slider' as const, default: control.default[index] });
      return (
        <>
          <Track label={`${label} x`} value={x} control={axis(0)} onChange={(next) => set([next, y])} />
          <Track label={`${label} y`} value={y} control={axis(1)} onChange={(next) => set([x, next])} />
        </>
      );
    }
    case 'toggle':
      return (
        <button
          type="button"
          role="switch"
          aria-checked={value as boolean}
          onClick={() => set(!value)}
          className={cn(ROW, 'cursor-pointer')}
        >
          {label}
          <span
            aria-hidden
            className={cn(
              'relative h-4 w-7 shrink-0 rounded-full transition-colors duration-200',
              value ? 'bg-foreground/85' : 'bg-foreground/15',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 left-0.5 size-3 rounded-full bg-card shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,0.61,0.36,1)]',
                value && 'translate-x-3',
              )}
            />
          </span>
        </button>
      );
    case 'color':
      return (
        <label className={cn(ROW, 'cursor-pointer focus-within:ring-2 focus-within:ring-ring')}>
          {label}
          <span className="flex items-center gap-2">
            <span className={VALUE}>{(value as string).toUpperCase()}</span>
            <span
              aria-hidden
              className="size-3.5 rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
              style={{ background: value as string }}
            />
          </span>
          <input
            type="color"
            value={value as string}
            onChange={(event) => set(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      );
    case 'select':
      return (
        <label className={cn(ROW, 'cursor-pointer focus-within:ring-2 focus-within:ring-ring')}>
          {label}
          <span className="flex items-center gap-1">
            <span className={VALUE}>{value as string}</span>
            <HugeiconsIcon icon={ArrowUpDownIcon} size={12} className="text-subtle-foreground" />
          </span>
          <select
            value={value as string}
            onChange={(event) => set(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {control.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      );
  }
}
