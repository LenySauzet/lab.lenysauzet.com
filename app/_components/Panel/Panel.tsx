'use client';

import { DragDropVerticalIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ParamStore, Schema } from '@lab/kit';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useState, type ReactNode, type RefObject } from 'react';

import { Hint, useHint } from '@/components/Hint';
import { ArrowDownDoubleIcon } from '@/components/icons/arrow-down-double';
import { ArrowUpDoubleIcon } from '@/components/icons/arrow-up-double';
import { Cancel01Icon } from '@/components/icons/cancel-01';
import { PauseIcon } from '@/components/icons/pause';
import { PlayIcon } from '@/components/icons/play';
import { RefreshIcon } from '@/components/icons/refresh';
import { Search01Icon } from '@/components/icons/search-01';
import { useEdgeFade } from '@/hooks/use-edge-fade';
import { usePanelOpen } from '@/hooks/use-panel-open';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useStage } from '@/hooks/use-stage';
import { labelOf } from '@/lib/panel/controls';
import { searchSchema } from '@/lib/panel/search';
import { AT_ONCE, EASE } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { Presets } from './Presets';
import { FIELD } from './rows/row';
import { ControlRow } from './rows/ControlRow';
import { IconButton } from './IconButton';
import { Section } from './Section';
import { usePanelDrag } from './use-panel-drag';
import { usePanelRest } from './use-panel-rest';

const SHOW = { duration: 0.3, ease: EASE } as const;
const FADE: Variants = {
  away: { opacity: 0, filter: 'blur(4px)' },
  here: { opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
};
const GROW: Variants = { away: { scale: 0.96 }, here: { scale: 1 } };
const PRESETS = 'presets';
const REVEAL = { duration: 0.2, ease: 'easeOut' } as const;

interface PanelProps {
  slug: string;
  bounds: RefObject<HTMLElement | null>;
}

export function Panel({ slug, bounds }: PanelProps) {
  const store = useStage((state) => state.store);
  const [open, setOpen] = usePanelOpen();
  const still = usePrefersReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && store && (
        <motion.div
          key="panel"
          variants={FADE}
          initial={still ? false : 'away'}
          animate="here"
          exit={still ? undefined : 'away'}
          transition={still ? AT_ONCE : SHOW}
          className="absolute top-18 right-4 z-30"
        >
          <Controls key={slug} slug={slug} store={store} bounds={bounds} onClose={() => setOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ControlsProps {
  slug: string;
  store: ParamStore;
  bounds: RefObject<HTMLElement | null>;
  onClose: () => void;
}

function Controls({ slug, store, bounds, onClose }: ControlsProps) {
  const { panel, dragging, start, end } = usePanelDrag(bounds);
  const { resting, watch: rest } = usePanelRest(panel);
  const { watch } = useEdgeFade(40);
  const hint = useHint();
  const still = usePrefersReducedMotion();
  const paused = useStage((state) => !!state.paused);
  const groups = Object.entries(store.params.schema).filter(([, entry]) => entry.kind === 'group');
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries([[PRESETS, true], ...groups.map(([key, entry]) => [key, !(entry.kind === 'group' && entry.collapsed)])]),
  );
  const folded = Object.values(open).every((shown) => !shown);

  const [query, setQuery] = useState<string>();
  const searching = !!query?.trim();
  const schema = searching ? searchSchema(store.params.schema, query ?? '') : store.params.schema;

  const toggle = (key: string) => setOpen((was) => ({ ...was, [key]: !was[key] }));
  const foldAll = () => setOpen((was) => Object.fromEntries(Object.keys(was).map((key) => [key, folded])));

  return (
    <motion.div
      ref={panel}
      variants={GROW}
      transition={still ? AT_ONCE : SHOW}
      role="region"
      aria-label="Controls"
      data-dragging={dragging || undefined}
      data-resting={(resting && !dragging) || undefined}
      {...rest}
      className="glass-surface flex max-h-[calc(100dvh-5.5rem-var(--panel-y,0px))] w-72 will-change-[translate] flex-col rounded-xl p-(--rim-width) shadow-[0_8px_24px_-16px_rgb(0_0_0/0.4)] glass-rest data-dragging:shadow-[0_16px_32px_-16px_rgb(0_0_0/0.5)]"
    >
      <div className="flex min-h-0 flex-col">
        <header
          onPointerDown={(event) => (event.target as HTMLElement).closest('button') || start(event)}
          onPointerUp={end}
          onPointerCancel={end}
          className="flex h-11 shrink-0 cursor-grab touch-none items-center justify-between border-b border-foreground/[0.06] pr-1.5 pl-2 select-none active:cursor-grabbing"
        >
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon icon={DragDropVerticalIcon} size={14} className="text-subtle-foreground" />
            <h2 className="text-xs font-medium text-foreground">Controls</h2>
          </div>
          <div className="relative flex items-center">
            <IconButton
              label={query === undefined ? 'Search' : 'Close search'}
              icon={Search01Icon}
              hint={hint}
              onClick={() => setQuery((was) => (was === undefined ? '' : undefined))}
            />
            <IconButton
              label={paused ? 'Play' : 'Pause'}
              icon={paused ? PlayIcon : PauseIcon}
              hint={hint}
              onClick={() => useStage.setState({ paused: !paused })}
            />
            <IconButton label="Reset" icon={RefreshIcon} hint={hint} onClick={() => store.reset()} />
            <IconButton
              label={folded ? 'Unfold all' : 'Fold all'}
              icon={folded ? ArrowDownDoubleIcon : ArrowUpDoubleIcon}
              hint={hint}
              onClick={foldAll}
            />
            <IconButton label="Close" icon={Cancel01Icon} hint={hint} onClick={onClose} />
            <Hint shown={hint.shown} />
          </div>
        </header>
        <AnimatePresence initial={false}>
          {query !== undefined && (
            <motion.div
              initial={{ height: 0, opacity: 0, filter: 'blur(4px)' }}
              animate={{ height: 'auto', opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
              exit={{ height: 0, opacity: 0, filter: 'blur(4px)' }}
              transition={still ? AT_ONCE : REVEAL}
              className="shrink-0 overflow-hidden"
            >
              <div className="px-2 pt-2 pb-1">
                <input
                  autoFocus
                  type="search"
                  value={query}
                  placeholder="Search controls"
                  aria-label="Search controls"
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => event.key === 'Escape' && setQuery(undefined)}
                  className={cn(FIELD, 'w-full [&::-webkit-search-cancel-button]:hidden')}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div
          ref={watch}
          className="divide-y divide-foreground/[0.05] overflow-y-auto rounded-b-[calc(var(--radius-xl)-var(--rim-width))] overscroll-contain py-1 [scrollbar-width:none]"
        >
          {!searching && (
            <Section title="Presets" open={open[PRESETS]} onToggle={() => toggle(PRESETS)}>
              <Presets store={store} slug={slug} />
            </Section>
          )}
          <SchemaRows store={store} schema={schema} open={open} expanded={searching} onToggle={toggle} />
          {searching && Object.keys(schema).length === 0 && (
            <p className="px-4 py-3 text-xs text-subtle-foreground">No controls match.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

interface SchemaRowsProps {
  store: ParamStore;
  schema: Schema;
  open: Record<string, boolean>;
  expanded: boolean;
  onToggle: (key: string) => void;
}

function SchemaRows({ store, schema, open, expanded, onToggle }: SchemaRowsProps) {
  const loose: ReactNode[] = [];
  const sections: ReactNode[] = [];
  for (const [key, entry] of Object.entries(schema)) {
    if (entry.kind === 'group') {
      sections.push(
        <Section key={key} title={labelOf(key, entry)} open={expanded || (open[key] ?? true)} onToggle={() => onToggle(key)}>
          {Object.entries(entry.params).map(([name, control]) =>
            control.kind === 'group' ? null : <ControlRow key={name} store={store} name={name} control={control} />,
          )}
        </Section>,
      );
    } else loose.push(<ControlRow key={key} store={store} name={key} control={entry} />);
  }
  return (
    <>
      {loose.length > 0 && <div className="flex flex-col gap-1 px-2 py-1.5">{loose}</div>}
      {sections}
    </>
  );
}
