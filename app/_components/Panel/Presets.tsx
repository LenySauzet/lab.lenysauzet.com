'use client';

import { DragDropVerticalIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { AnyValues, ParamStore } from '@lab/kit';
import { Reorder, useDragControls } from 'motion/react';
import { useRef, useState, useSyncExternalStore, type SubmitEvent } from 'react';

import { Hint, useHint } from '@/components/Hint';
import { Delete02Icon } from '@/components/icons/delete-02';
import { Download01Icon } from '@/components/icons/download-01';
import { FileDownloadIcon } from '@/components/icons/file-download';
import { FileEditIcon } from '@/components/icons/file-edit';
import { DEFAULT_PRESET, nextName, parseSaved, presetOf, sameValues, savedKey, type Look } from '@/lib/panel/presets';
import { cn } from '@/lib/utils';

import { IconButton } from './IconButton';
import { Choice } from './rows/Choice';
import { FIELD, ROW } from './rows/row';

const CUSTOM = 'Custom';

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
  const built = presetOf(store.params, values);

  const keep = (next: Look[]) => {
    setLooks(next);
    localStorage.setItem(savedKey(slug), JSON.stringify(next));
  };
  const change = (id: string, patch: Partial<Look>) => keep(looks.map((look) => (look.id === id ? { ...look, ...patch } : look)));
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
          className="glass-button h-8 shrink-0 rounded-md px-3 text-xs outline-none transition-[scale] duration-200 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
        >
          Save
        </button>
      </form>
      <Choice
        label="Preset"
        value={built}
        options={[DEFAULT_PRESET, ...Object.keys(store.params.presets)]}
        placeholder={CUSTOM}
        onChange={(preset) => (preset === DEFAULT_PRESET ? store.reset() : store.applyPreset(preset))}
      />
      <Reorder.Group axis="y" values={looks} onReorder={keep} className="flex flex-col gap-1">
        {looks.map((look) => (
          <Saved
            key={look.id}
            look={look}
            active={built !== DEFAULT_PRESET && sameValues(look.values, values)}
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
  const [lifted, setLifted] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  const commit = (text: string) => {
    setEditing(false);
    if (text.trim()) onRename(text.trim());
  };

  return (
    <Reorder.Item
      value={look}
      dragListener={false}
      dragControls={drag}
      onDragStart={() => setLifted(true)}
      onDragEnd={() => setLifted(false)}
      className={cn(
        ROW,
        'gap-1 overflow-visible pl-1',
        active && 'bg-foreground/[0.1] text-foreground hover:bg-foreground/[0.1]',
        lifted &&
          'z-10 border border-foreground/10 bg-[color-mix(in_oklab,var(--card),var(--foreground)_3%)] shadow-[0_12px_24px_-12px_rgb(0_0_0/0.5)] transition-none hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_3%)]',
      )}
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
          ref={field}
          autoFocus
          defaultValue={look.name}
          aria-label="New name"
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => commit(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'Escape') {
              event.currentTarget.value = look.name;
              event.currentTarget.blur();
            }
          }}
          className={cn(FIELD, 'h-6 flex-1 px-2')}
        />
      ) : (
        <button type="button" onClick={onApply} className="flex h-full min-w-0 flex-1 items-center rounded-sm text-left outline-none focus-visible:ring-1 focus-visible:ring-foreground/30">
          <span className="truncate">{look.name}</span>
        </button>
      )}
      <div className="relative flex shrink-0 items-center">
        <IconButton
          label={editing ? 'Confirm' : 'Rename'}
          icon={editing ? FileDownloadIcon : FileEditIcon}
          glyph={13}
          hint={hint}
          keepsFocus={editing}
          onClick={() => (editing ? field.current?.blur() : setEditing(true))}
          className="size-6"
        />
        <IconButton label="Overwrite" icon={Download01Icon} glyph={13} hint={hint} onClick={onOverwrite} className="size-6" />
        <IconButton label="Delete" icon={Delete02Icon} glyph={13} hint={hint} onClick={onDelete} className="size-6" />
        <Hint shown={hint.shown} />
      </div>
    </Reorder.Item>
  );
}
