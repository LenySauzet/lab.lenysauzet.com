'use client';

import { DragDropVerticalIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ParamStore, Schema } from '@lab/kit';
import { AnimatePresence, motion, useMotionValue } from 'motion/react';
import { useRef, useState, type ComponentType, type PointerEvent, type ReactNode, type RefObject } from 'react';

import { Hint, useHint } from '@/components/Hint';
import { ArrowDownDoubleIcon } from '@/components/icons/arrow-down-double';
import { ArrowUpDoubleIcon } from '@/components/icons/arrow-up-double';
import { Cancel01Icon } from '@/components/icons/cancel-01';
import { PauseIcon } from '@/components/icons/pause';
import { PlayIcon } from '@/components/icons/play';
import { RefreshIcon } from '@/components/icons/refresh';
import { useGlyph } from '@/hooks/use-glyph';
import type { AnimatedIconProps } from '@/hooks/use-icon-animation';
import { usePanelOpen } from '@/hooks/use-panel-open';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useStage } from '@/hooks/use-stage';
import { labelOf } from '@/lib/panel/controls';
import { AT_ONCE, EASE } from '@/lib/motion';

import { Presets } from './Presets';
import { ControlRow } from './rows/ControlRow';
import { Section } from './Section';

const SHOW = { duration: 0.3, ease: EASE } as const;
const AWAY = { opacity: 0, scale: 0.96, filter: 'blur(4px)' };
const HERE = { opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } };
const LIFT_SPRING = { type: 'spring', stiffness: 500, damping: 30 } as const;
const PRESETS = 'presets';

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
          initial={still ? false : AWAY}
          animate={HERE}
          exit={still ? undefined : AWAY}
          transition={still ? AT_ONCE : SHOW}
          className="absolute top-16 right-4 z-30 origin-top-right"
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

function useDrag(bounds: RefObject<HTMLElement | null>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [lifted, setLifted] = useState(false);
  const held = useRef<{ id: number; px: number; py: number; x: number; y: number; box: DOMRect; area: DOMRect }>(
    undefined,
  );

  const start = (event: PointerEvent<HTMLElement>, panel: HTMLElement | null) => {
    const area = bounds.current?.getBoundingClientRect();
    if (!panel || !area || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current = {
      id: event.pointerId,
      px: event.clientX,
      py: event.clientY,
      x: x.get(),
      y: y.get(),
      box: panel.getBoundingClientRect(),
      area,
    };
    setLifted(true);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const from = held.current;
    if (!from || from.id !== event.pointerId) return;
    const dx = Math.min(Math.max(event.clientX - from.px, from.area.left - from.box.left), from.area.right - from.box.right);
    const dy = Math.min(Math.max(event.clientY - from.py, from.area.top - from.box.top), from.area.bottom - from.box.bottom);
    x.set(from.x + dx);
    y.set(from.y + dy);
  };
  const end = () => {
    held.current = undefined;
    setLifted(false);
  };

  return { x, y, lifted, start, move, end };
}

function Controls({ slug, store, bounds, onClose }: ControlsProps) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDrag(bounds);
  const still = usePrefersReducedMotion();
  const hint = useHint();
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
      ref={panel}
      role="region"
      aria-label="Controls"
      style={{ x: drag.x, y: drag.y }}
      animate={{ scale: drag.lifted && !still ? 1.02 : 1 }}
      transition={LIFT_SPRING}
      data-lifted={drag.lifted || undefined}
      className="glass-surface flex max-h-[calc(100dvh-5.5rem)] w-72 flex-col rounded-xl shadow-[0_8px_24px_-16px_rgb(0_0_0/0.4)] transition-shadow duration-300 data-lifted:shadow-[0_24px_48px_-16px_rgb(0_0_0/0.55)]"
    >
      <header
        onPointerDown={(event) => (event.target as HTMLElement).closest('button') || drag.start(event, panel.current)}
        onPointerMove={drag.move}
        onPointerUp={drag.end}
        onPointerCancel={drag.end}
        className="flex h-11 shrink-0 cursor-grab touch-none items-center justify-between border-b border-foreground/[0.06] pr-1.5 pl-2 select-none active:cursor-grabbing"
      >
        <div className="flex items-center gap-1.5">
          <HugeiconsIcon icon={DragDropVerticalIcon} size={14} className="text-subtle-foreground" />
          <h2 className="text-xs font-medium text-foreground">Controls</h2>
        </div>
        <div className="relative flex items-center">
          <HeaderButton
            label={paused ? 'Play' : 'Pause'}
            icon={paused ? PlayIcon : PauseIcon}
            hint={hint}
            onClick={() => useStage.setState({ paused: !paused })}
          />
          <HeaderButton label="Reset" icon={RefreshIcon} hint={hint} onClick={() => store.reset()} />
          <HeaderButton
            label={folded ? 'Unfold all' : 'Fold all'}
            icon={folded ? ArrowDownDoubleIcon : ArrowUpDoubleIcon}
            hint={hint}
            onClick={foldAll}
          />
          <HeaderButton label="Close" icon={Cancel01Icon} hint={hint} onClick={onClose} />
          <Hint shown={hint.shown} />
        </div>
      </header>
      <div className="divide-y divide-foreground/[0.05] overflow-y-auto overscroll-contain py-1 [scrollbar-width:none]">
        <Section title="Presets" open={open[PRESETS]} onToggle={() => toggle(PRESETS)}>
          <Presets store={store} slug={slug} />
        </Section>
        <SchemaRows store={store} schema={store.params.schema} open={open} onToggle={toggle} />
      </div>
    </motion.div>
  );
}

interface SchemaRowsProps {
  store: ParamStore;
  schema: Schema;
  open: Record<string, boolean>;
  onToggle: (key: string) => void;
}

function SchemaRows({ store, schema, open, onToggle }: SchemaRowsProps) {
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
      {loose.length > 0 && <div className="flex flex-col gap-1 px-2 py-1.5">{loose}</div>}
      {sections}
    </>
  );
}

interface HeaderButtonProps {
  label: string;
  icon: ComponentType<AnimatedIconProps>;
  hint: ReturnType<typeof useHint>;
  onClick: () => void;
}

function HeaderButton({ label, icon, hint, onClick }: HeaderButtonProps) {
  const { glyph, play } = useGlyph(icon, 15);
  return (
    <button
      type="button"
      aria-label={label}
      {...hint.on(label, label, play)}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-md text-subtle-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:text-foreground active:scale-90"
    >
      {glyph}
    </button>
  );
}
