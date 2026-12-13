'use client';

import type { Control, ParamStore, Value } from '@lab/kit';

import { useParam } from '@/hooks/use-param';
import { labelOf } from '@/lib/panel/controls';
import { cn } from '@/lib/utils';

import { Choice } from './Choice';
import { ColorPicker } from './ColorPicker';
import { Described } from './Described';
import { ROW } from './row';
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
      <button type="button" data-row onClick={() => store.trigger(name as never)} className={cn(ROW, 'active:scale-[0.98]')}>
        <Described text={control.description}>{label}</Described>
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
  const named = <Described text={control.description}>{label}</Described>;

  switch (control.kind) {
    case 'slider':
      return <Track label={label} description={control.description} value={value as number} control={control} onChange={set} />;
    case 'vector2': {
      const [x, y] = value as readonly [number, number];
      const axis = (index: 0 | 1) => ({ ...control, kind: 'slider' as const, default: control.default[index] });
      return (
        <>
          <Track
            label={`${label} x`}
            description={control.description}
            value={x}
            control={axis(0)}
            onChange={(next) => set([next, y])}
          />
          <Track
            label={`${label} y`}
            description={control.description}
            value={y}
            control={axis(1)}
            onChange={(next) => set([x, next])}
          />
        </>
      );
    }
    case 'toggle':
      return (
        <button
          type="button"
          role="switch"
          data-row
          aria-checked={value as boolean}
          onClick={() => set(!value)}
          className={cn(ROW, 'active:scale-[0.98]')}
        >
          {named}
          <span
            aria-hidden
            className={cn(
              'relative flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-300',
              value ? 'bg-foreground/85' : 'bg-foreground/15',
            )}
          >
            <span className="ml-0.5 block h-3 w-3 rounded-full bg-card shadow-sm [transition:translate_.25s_ease,width_.12s_ease] group-active/row:w-4 group-aria-checked/row:translate-x-3 group-aria-checked/row:[transition:translate_.35s_cubic-bezier(0.2,0.85,0.32,1.2),width_.12s_ease] group-aria-checked/row:group-active/row:translate-x-2 motion-reduce:transition-none" />
          </span>
        </button>
      );
    case 'color':
      return <ColorPicker label={named} value={value as string} alpha={control.alpha} onChange={set} />;
    case 'select':
      return <Choice label={named} value={value as string} options={control.options} onChange={set} />;
  }
}
