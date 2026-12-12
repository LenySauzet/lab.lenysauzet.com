'use client';

import { Delete02Icon, Download04Icon, DragDropVerticalIcon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { matchPreset, sameValue, type AnyValues, type ParamStore } from '@lab/kit';
import { Reorder, useDragControls } from 'motion/react';
import { useState, useSyncExternalStore, type SubmitEvent } from 'react';

import { Hint, useHint } from '@/components/Hint';
import { nextName, parseSaved, savedKey, type Look } from '@/lib/panel/presets';
import { cn } from '@/lib/utils';

import { ROW } from './rows/row';

const FIELD =
  'h-8 min-w-0 rounded-md border border-foreground/10 bg-transparent px-3 text-xs text-foreground outline-none transition-colors duration-200 placeholder:text-subtle-foreground hover:border-foreground/15 focus:border-foreground/25';
const LIFT = { scale: 1.02, boxShadow: '0 12px 24px -12px rgb(0 0 0 / 0.5)' };

const same = (a: AnyValues, b: AnyValues) => Object.keys(a).every((key) => sameValue(a[key], b[key]));

interface PresetsProps {
  store: ParamStore;
  slug: string;
}

export function Presets({ store, slug }: PresetsProps) {
  const values = useSyncExternalStore(
    store.subscribe,
    () => store.get(),
    () => store.get(),
  ) as AnyValues;
  const [looks, setLooks] = useState<Look[]>(() => parseSaved(store.params, localStorage.getItem(savedKey(slug))));
  const [name, setName] = useState('');
  const placeholder = nextName([...Object.keys(store.params.presets), ...looks.map((look) => look.name)]);
  const built = matchPreset(store.params, values);

  const keep = (next: Look[]) => {
    setLooks(next);
    localStorage.setItem(savedKey(slug), JSON.stringify(next));
  };
  const change = (id: string, patch: Partial<Look>) =>
    keep(looks.map((look) => (look.id === id ? { ...look, ...patch } : look)));
  const save = (event: SubmitEvent) => {
    event.preventDefault();
    keep([...looks, { id: crypto.randomUUID(), name: name.trim() || placeholder, values }]);
    setName('');
  };

  return (
    <div className="flex flex-col gap-1">
      <form onSubmit={save} className="flex gap-1">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={placeholder}
          aria-label="Preset name"
          className={cn(FIELD, 'flex-1')}
        />
        <button
          type="submit"
          className="h-8 shrink-0 rounded-md border border-foreground/10 bg-foreground/[0.04] px-3 text-xs text-foreground outline-none transition-[background-color,border-color,scale] duration-200 hover:border-foreground/15 hover:bg-foreground/[0.08] focus-visible:border-foreground/30 active:scale-[0.97]"
        >
          Save
        </button>
      </form>
      {Object.keys(store.params.presets).map((preset) => (
        <div key={preset} className={ROW}>
          <Apply name={preset} active={built === preset} onApply={() => store.applyPreset(preset)} />
        </div>
      ))}
      <Reorder.Group axis="y" values={looks} onReorder={keep} className="flex flex-col gap-1">
        {looks.map((look) => (
          <Saved
            key={look.id}
            look={look}
            active={!built && same(look.values, values)}
            onApply={() => store.set(look.values as never)}
            onRename={(next) => change(look.id, { name: next })}
            onOverwrite={() => change(look.id, { values })}
            onDelete={() => keep(looks.filter((other) => other.id !== look.id))}
          />
        ))}
      </Reorder.Group>
    </div>
  );
}

function Apply({ name, active, onApply }: { name: string; active: boolean; onApply: () => void }) {
  return (
    <button
      type="button"
      onClick={onApply}
      className={cn(
        'flex h-full min-w-0 flex-1 items-center gap-2 text-left outline-none',
        active && 'text-foreground',
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 shrink-0 rounded-full transition-colors', active ? 'bg-primary' : 'bg-foreground/15')}
      />
      <span className="truncate">{name}</span>
    </button>
  );
}

interface SavedProps {
  look: Look;
  active: boolean;
  onApply: () => void;
  onRename: (name: string) => void;
  onOverwrite: () => void;
  onDelete: () => void;
}

function Saved({ look, active, onApply, onRename, onOverwrite, onDelete }: SavedProps) {
  const drag = useDragControls();
  const hint = useHint();
  const [editing, setEditing] = useState(false);

  const commit = (text: string) => {
    setEditing(false);
    if (text.trim()) onRename(text.trim());
  };

  return (
    <Reorder.Item
      value={look}
      dragListener={false}
      dragControls={drag}
      whileDrag={LIFT}
      className={cn(ROW, 'gap-1 overflow-visible pl-1')}
    >
      <span
        aria-hidden
        onPointerDown={(event) => drag.start(event)}
        className="grid h-full w-5 shrink-0 cursor-grab touch-none place-items-center text-subtle-foreground/70 transition-colors hover:text-muted-foreground active:cursor-grabbing"
      >
        <HugeiconsIcon icon={DragDropVerticalIcon} size={12} />
      </span>
      {editing ? (
        <input
          autoFocus
          defaultValue={look.name}
          aria-label="New name"
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => commit(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'Escape') setEditing(false);
          }}
          className={cn(FIELD, 'h-6 flex-1 px-2')}
        />
      ) : (
        <Apply name={look.name} active={active} onApply={onApply} />
      )}
      <div className="relative flex shrink-0 items-center">
        <Action icon={PencilEdit02Icon} label="Rename" hint={hint} onClick={() => setEditing(true)} />
        <Action icon={Download04Icon} label="Overwrite with current settings" hint={hint} onClick={onOverwrite} />
        <Action icon={Delete02Icon} label="Delete" hint={hint} onClick={onDelete} />
        <Hint shown={hint.shown} side="above" />
      </div>
    </Reorder.Item>
  );
}

interface ActionProps {
  icon: IconSvgElement;
  label: string;
  hint: ReturnType<typeof useHint>;
  onClick: () => void;
}

function Action({ icon, label, hint, onClick }: ActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      {...hint.on(label, label)}
      onClick={onClick}
      className="grid size-6 place-items-center rounded text-subtle-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:text-foreground active:scale-90"
    >
      <HugeiconsIcon icon={icon} size={13} />
    </button>
  );
}
