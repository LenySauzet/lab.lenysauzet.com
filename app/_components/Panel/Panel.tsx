'use client';

import {
  Cancel01Icon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  SlidersHorizontalIcon,
  UnfoldLessIcon,
  UnfoldMoreIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import type { ParamStore, Schema } from '@lab/kit';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { useState, type ReactNode, type RefObject } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useStage } from '@/hooks/use-stage';
import { useStored } from '@/hooks/use-stored';
import { labelOf } from '@/lib/panel/controls';
import { AT_ONCE, EASE } from '@/lib/motion';

import { Presets } from './Presets';
import { ControlRow } from './rows/ControlRow';
import { Section } from './Section';

const STATES = ['open', 'closed'] as const;
const SHOW = { duration: 0.3, ease: EASE } as const;
const AWAY = { opacity: 0, scale: 0.96, filter: 'blur(4px)' };
const HERE = { opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } };
const PRESETS = 'presets';

interface PanelProps {
  slug: string;
  bounds: RefObject<HTMLElement | null>;
}

export function Panel({ slug, bounds }: PanelProps) {
  const store = useStage((state) => state.store);
  const [state, setState] = useStored('lab:panel', STATES, 'open');
  const still = usePrefersReducedMotion();
  const motionOf = {
    initial: still ? false : AWAY,
    animate: HERE,
    exit: still ? undefined : AWAY,
    transition: still ? AT_ONCE : SHOW,
  } as const;

  return (
    <AnimatePresence initial={false} mode="popLayout">
      {state === 'open' && store ? (
        <motion.div key="panel" {...motionOf} className="absolute top-16 right-4 z-30 origin-top-right">
          <Controls key={slug} slug={slug} store={store} bounds={bounds} onClose={() => setState('closed')} />
        </motion.div>
      ) : (
        store && (
          <motion.button
            key="pill"
            type="button"
            {...motionOf}
            onClick={() => setState('open')}
            className="glass-surface absolute top-16 right-4 z-30 flex h-9 origin-top-right cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
          >
            <HugeiconsIcon icon={SlidersHorizontalIcon} size={14} />
            Controls
          </motion.button>
        )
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
  const drag = useDragControls();
  const paused = useStage((state) => !!state.paused);
  const groups = Object.entries(store.params.schema).filter(([, entry]) => entry.kind === 'group');
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries([[PRESETS, true], ...groups.map(([key, entry]) => [key, !(entry.kind === 'group' && entry.collapsed)])]),
  );
  const folded = Object.values(open).every((shown) => !shown);

  const toggle = (key: string) => setOpen((was) => ({ ...was, [key]: !was[key] }));
  const foldAll = () => setOpen((was) => Object.fromEntries(Object.keys(was).map((key) => [key, folded])));

  return (
    <motion.div
      drag
      dragListener={false}
      dragControls={drag}
      dragMomentum={false}
      dragConstraints={bounds}
      dragElastic={0.08}
      role="region"
      aria-label="Controls"
      className="glass-surface flex max-h-[calc(100dvh-5.5rem)] w-72 flex-col rounded-xl"
    >
      <header
        onPointerDown={(event) => (event.target as HTMLElement).closest('button') || drag.start(event)}
        className="flex h-11 shrink-0 cursor-grab items-center justify-between border-b border-foreground/[0.06] pr-1.5 pl-4 active:cursor-grabbing"
      >
        <h2 className="text-xs font-medium text-foreground">Controls</h2>
        <div className="flex items-center">
          <HeaderButton
            label={paused ? 'Play' : 'Pause'}
            icon={paused ? PlayIcon : PauseIcon}
            onClick={() => useStage.setState({ paused: !paused })}
          />
          <HeaderButton label="Reset" icon={RefreshIcon} onClick={() => store.reset()} />
          <HeaderButton
            label={folded ? 'Unfold all' : 'Fold all'}
            icon={folded ? UnfoldMoreIcon : UnfoldLessIcon}
            onClick={foldAll}
          />
          <HeaderButton label="Close" icon={Cancel01Icon} onClick={onClose} />
        </div>
      </header>
      <div className="overflow-y-auto overscroll-contain py-1 [scrollbar-width:none]">
        <Section title="Presets" open={open[PRESETS]} onToggle={() => toggle(PRESETS)}>
          <Presets store={store} slug={slug} />
        </Section>
        <Schema store={store} schema={store.params.schema} open={open} onToggle={toggle} />
      </div>
    </motion.div>
  );
}

interface SchemaProps {
  store: ParamStore;
  schema: Schema;
  open: Record<string, boolean>;
  onToggle: (key: string) => void;
}

function Schema({ store, schema, open, onToggle }: SchemaProps) {
  const loose: ReactNode[] = [];
  const sections: ReactNode[] = [];
  for (const [key, entry] of Object.entries(schema)) {
    if (entry.kind === 'group') {
      sections.push(
        <Section key={key} title={labelOf(key, entry)} open={open[key] ?? true} onToggle={() => onToggle(key)}>
          {Object.entries(entry.params).map(([name, control]) =>
            control.kind === 'group' ? null : <ControlRow key={name} store={store} name={name} control={control} />,
          )}
        </Section>,
      );
    } else loose.push(<ControlRow key={key} store={store} name={key} control={entry} />);
  }
  return (
    <>
      {loose.length > 0 && <div className="flex flex-col gap-1 px-2 py-1">{loose}</div>}
      {sections}
    </>
  );
}

interface HeaderButtonProps {
  label: string;
  icon: IconSvgElement;
  onClick: () => void;
}

function HeaderButton({ label, icon, onClick }: HeaderButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-md text-subtle-foreground outline-none transition-[color,scale] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
    >
      <HugeiconsIcon icon={icon} size={15} />
    </button>
  );
}
