'use client';

import { Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { matchPreset, sameValue, type AnyValues, type ParamStore } from '@lab/kit';
import { useState, useSyncExternalStore, type FormEvent } from 'react';

import { nextName, parseSaved, savedKey, type Saved } from '@/lib/panel/presets';
import { cn } from '@/lib/utils';

import { ROW } from './rows/row';

interface PresetsProps {
  store: ParamStore;
  slug: string;
}

const same = (a: AnyValues, b: AnyValues) => Object.keys(a).every((key) => sameValue(a[key], b[key]));

export function Presets({ store, slug }: PresetsProps) {
  const values = useSyncExternalStore(
    store.subscribe,
    () => store.get(),
    () => store.get(),
  ) as AnyValues;
  const [saved, setSaved] = useState<Saved>(() => parseSaved(store.params, localStorage.getItem(savedKey(slug))));
  const [name, setName] = useState('');
  const placeholder = nextName([...Object.keys(store.params.presets), ...Object.keys(saved)]);
  const built = matchPreset(store.params, values);

  const keep = (next: Saved) => {
    setSaved(next);
    localStorage.setItem(savedKey(slug), JSON.stringify(next));
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    keep({ ...saved, [name.trim() || placeholder]: values });
    setName('');
  };
  const forget = (preset: string) => keep(Object.fromEntries(Object.entries(saved).filter(([key]) => key !== preset)));

  return (
    <div className="flex flex-col gap-1">
      <form onSubmit={save} className="flex gap-1">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={placeholder}
          aria-label="Preset name"
          className={cn(ROW, 'flex-1 text-foreground placeholder:text-subtle-foreground')}
        />
        <button
          type="submit"
          className="h-8 shrink-0 cursor-pointer rounded-md bg-foreground px-3 text-xs font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
        >
          Save
        </button>
      </form>
      {Object.keys(store.params.presets).map((preset) => (
        <Preset key={preset} name={preset} active={built === preset} onApply={() => store.applyPreset(preset)} />
      ))}
      {Object.entries(saved).map(([preset, look]) => (
        <Preset
          key={preset}
          name={preset}
          active={!built && same(look, values)}
          onApply={() => store.set(look as never)}
          onForget={() => forget(preset)}
        />
      ))}
    </div>
  );
}

interface PresetProps {
  name: string;
  active: boolean;
  onApply: () => void;
  onForget?: () => void;
}

function Preset({ name, active, onApply, onForget }: PresetProps) {
  return (
    <div className={cn(ROW, 'p-0', active && 'text-foreground')}>
      <button
        type="button"
        onClick={onApply}
        className="flex h-full flex-1 cursor-pointer items-center gap-2 px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className={cn('size-1.5 rounded-full', active ? 'bg-primary' : 'bg-foreground/15')} />
        {name}
      </button>
      {onForget && (
        <button
          type="button"
          aria-label={`Delete ${name}`}
          onClick={onForget}
          className="grid size-8 shrink-0 cursor-pointer place-items-center text-subtle-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HugeiconsIcon icon={Delete02Icon} size={13} />
        </button>
      )}
    </div>
  );
}
