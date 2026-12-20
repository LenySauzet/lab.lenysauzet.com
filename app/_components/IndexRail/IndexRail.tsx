'use client';

import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import { ArrowDownDoubleIcon } from '@/components/icons/arrow-down-double';
import { Badge } from '@/components/ui/badge';
import type { AnimatedIconHandle } from '@/hooks/use-icon-animation';
import { useIndexShown } from '@/hooks/use-index-shown';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useStored } from '@/hooks/use-stored';
import { useToday } from '@/hooks/use-today';
import { mediaOf } from '@/lib/cdn';
import { catalogue } from '@/lib/experiments/catalogue';
import { byCollection, byRecent, collectionsIn, isNew } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { AT_ONCE, EASE } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { fadeRamp } from './fade';
import { CollectionRow, EntryRow, Gap, Title } from './Row';
import { Thumbnail } from './Thumbnail';
import { useCascade, walkDuration } from './use-cascade';

const SORTS = ['recent', 'collection'] as const;
const SORTABLE = collectionsIn(catalogue).length > 1;
const OPEN_DELAY = 120;
const EDGE = 96;
const VEIL_BLUR = 6;
const REST_BLUR = 3;
const VEIL_MARGIN = 160;
const LEAVE_MARGIN = 48;
const RAMP = fadeRamp('to right', 0);
const EDGES = 'linear-gradient(to bottom, transparent 72px, black 176px, black 86%, transparent)';
const EDGE_BLUR = `linear-gradient(to bottom, black 72px, transparent 176px, transparent 86%, black), ${RAMP}`;
const VEIL = { duration: 0.5, ease: EASE } as const;
const PRESENCE = { duration: 0.45, ease: EASE } as const;
const ARRIVAL = { duration: 0.8, ease: EASE, delay: 0.6 } as const;
const ARRIVAL_BLUR = 8;
const TITLES_AFTER = 1;
const TICK = { after: 700, step: 14, grow: 500 };
const TICK_STYLE = {
  '--tick-after': `${TICK.after}ms`,
  '--tick-step': `${TICK.step}ms`,
  '--tick-grow': `${TICK.grow}ms`,
} as CSSProperties;

type Line = { key: string; kind: 'collection'; label: string; first: boolean } | { key: string; kind: 'entry'; entry: Entry };

function linesOf(sort: (typeof SORTS)[number]): Line[] {
  if (!SORTABLE || sort === 'recent') {
    return byRecent(catalogue).map((entry): Line => ({ key: entry.slug, kind: 'entry', entry }));
  }
  return byCollection(catalogue).flatMap(({ collection, entries }, index): Line[] => [
    { key: `collection:${collection}`, kind: 'collection', label: collection, first: index === 0 },
    ...entries.map((entry): Line => ({ key: entry.slug, kind: 'entry', entry })),
  ]);
}

interface IndexRailProps {
  current?: string;
  pinned?: boolean;
}

export function IndexRail({ current, pinned = false }: IndexRailProps) {
  const [sort, setSort] = useStored('lab:index-sort', SORTS, 'recent');
  const [shown] = useIndexShown();
  const present = pinned || shown;
  const [near, setNear] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pointed, setPointed] = useState<Entry>();
  const [widest, setWidest] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [arriving, setArriving] = useState(true);
  const timer = useRef<number>(undefined);
  const arrows = useRef<AnimatedIconHandle>(null);
  const still = usePrefersReducedMotion();
  const today = useToday();

  const lines = useMemo(() => linesOf(sort), [sort]);
  const keys = useMemo(() => [...(SORTABLE ? ['sort'] : []), ...lines.map((line) => line.key)], [lines]);
  const opened = pinned || (shown && (near || focused));
  const cascade = useCascade(keys, opened, still, TITLES_AFTER);
  const sortShown = cascade.get('sort');

  const presence = useMotionValue(0);
  const arrived = useRef(false);
  const rested = useTransform(presence, (shown) => (shown === 0 ? 'none' : `blur(${(shown * REST_BLUR).toFixed(2)}px)`));
  const shift = useTransform(presence, (shown) => (shown - 1) * 12);
  const blur = useTransform(presence, (shown) => (shown >= 1 ? 'none' : `blur(${((1 - shown) * ARRIVAL_BLUR).toFixed(2)}px)`));

  useEffect(() => {
    const running = animate(presence, present ? 1 : 0, still ? AT_ONCE : arrived.current ? PRESENCE : ARRIVAL);
    arrived.current = true;
    return () => running.stop();
  }, [present, still, presence]);

  const veil = useMotionValue(0);
  const backdrop = useTransform(veil, (shown) => (shown === 0 ? 'none' : `blur(${(shown * VEIL_BLUR).toFixed(2)}px)`));

  useEffect(() => {
    const delay = opened ? (arriving ? ARRIVAL.delay : 0) : walkDuration(keys.length);
    const running = animate(veil, opened ? 1 : 0, still ? AT_ONCE : { ...VEIL, delay });
    return () => running.stop();
  }, [opened, still, veil, keys.length, arriving]);

  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      const node = list.current;
      if (cancelled || !node) return;
      const left = node.getBoundingClientRect().left;
      const reaches = [...node.querySelectorAll('[data-title]')].map((title) => title.getBoundingClientRect().right - left);
      setWidest(reaches.length ? Math.round(Math.max(...reaches)) : 0);
    };
    const frame = requestAnimationFrame(measure);
    void document.fonts.ready.then(measure);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [lines]);

  useEffect(() => {
    if (!opened) return;
    for (const { slug } of catalogue) {
      const media = mediaOf(slug);
      if (media) new Image().src = media.thumbnail;
    }
  }, [opened]);

  useEffect(() => {
    const away = () => {
      clearTimeout(timer.current);
      setNear(false);
      setFocused(false);
      setPointed(undefined);
    };
    window.addEventListener('blur', away);
    return () => window.removeEventListener('blur', away);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const ticks = list.current?.querySelectorAll<HTMLElement>('[data-tick]') ?? [];
    ticks.forEach((tick, index) => tick.style.setProperty('--i', `${index}`));
    if (!arriving) return;
    const done = window.setTimeout(() => setArriving(false), TICK.after + ticks.length * TICK.step + TICK.grow);
    return () => clearTimeout(done);
  }, [lines, arriving]);

  const reach = useRef(EDGE);
  useEffect(() => {
    reach.current = widest ? widest + LEAVE_MARGIN : EDGE;
  }, [widest]);

  useEffect(() => {
    let inside = false;
    const leave = () => {
      inside = false;
      clearTimeout(timer.current);
      setNear(false);
      setPointed(undefined);
    };
    const follow = (event: PointerEvent) => {
      if (!event.isTrusted || event.pointerType === 'touch') return;
      const left = nav.current?.getBoundingClientRect().left ?? 0;
      const x = event.clientX - left;
      if (!inside && x >= 0 && x < EDGE) {
        inside = true;
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setNear(true), OPEN_DELAY);
      } else if (inside && (x < 0 || x > reach.current)) leave();
    };
    const out = (event: PointerEvent) => event.isTrusted && !event.relatedTarget && inside && leave();
    window.addEventListener('pointermove', follow, { capture: true, passive: true });
    window.addEventListener('pointerout', out, { capture: true });
    return () => {
      window.removeEventListener('pointermove', follow, { capture: true });
      window.removeEventListener('pointerout', out, { capture: true });
    };
  }, []);

  return (
    <nav
      ref={nav}
      aria-label="Experiments"
      inert={!present}
      onFocus={(event) => event.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      style={{ width: widest ? widest + VEIL_MARGIN : undefined }}
      className="pointer-events-none absolute inset-y-0 left-0 z-30"
    >
      <motion.div
        aria-hidden
        className="absolute inset-y-0 left-0 w-16"
        style={{ backdropFilter: rested, WebkitBackdropFilter: rested, maskImage: RAMP, WebkitMaskImage: RAMP }}
      />

      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ backdropFilter: backdrop, WebkitBackdropFilter: backdrop, maskImage: RAMP, WebkitMaskImage: RAMP }}
      />
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-ink-ground/35"
        style={{ opacity: veil, maskImage: RAMP, WebkitMaskImage: RAMP }}
      />
      <motion.div
        ref={list}
        style={{
          opacity: presence,
          x: shift,
          filter: blur,
          maskImage: EDGES,
          WebkitMaskImage: EDGES,
          width: widest ? widest + LEAVE_MARGIN : undefined,
        }}
        className={cn(
          'absolute inset-y-0 left-0 overflow-y-auto [scrollbar-width:none]',
          opened ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <div data-arriving={arriving || undefined} style={TICK_STYLE} className="flex flex-col pt-[38vh] pb-[50vh]">
          {sortShown && (
            <button
              type="button"
              tabIndex={opened ? undefined : -1}
              onPointerEnter={() => arrows.current?.startAnimation()}
              onClick={() => setSort(sort === 'recent' ? 'collection' : 'recent')}
              className="group/sort mb-5 flex w-fit items-center gap-1.5 rounded-sm pl-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Title shown={sortShown} className="flex items-center gap-1.5 text-ink">
                Sorted by {sort}
                <ArrowDownDoubleIcon ref={arrows} size={13} />
              </Title>
            </button>
          )}

          {lines.map((line) => {
            const shown = cascade.get(line.key);
            if (!shown) return null;

            if (line.kind === 'collection') {
              return (
                <Fragment key={line.key}>
                  {!line.first && <Gap />}
                  {!line.first && <Gap />}
                  <CollectionRow shown={shown}>{line.label}</CollectionRow>
                </Fragment>
              );
            }

            const { entry } = line;
            return (
              <EntryRow
                key={line.key}
                href={`/${entry.slug}`}
                shown={shown}
                here={entry.slug === current}
                live={opened}
                onPoint={(on) => setPointed((was) => (on ? entry : was === entry ? undefined : was))}
                badge={
                  today && isNew(entry.meta.date, today) ? (
                    <Badge className="glass-rim relative h-4 rounded-md bg-primary/20 px-1.5 [--rim-highlight:0.2] [--rim-ink:var(--primary)] font-display text-[0.625rem] tracking-normal normal-case [text-shadow:none]">
                      New
                    </Badge>
                  ) : undefined
                }
              >
                {entry.meta.title}
              </EntryRow>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        aria-hidden
        style={{
          backdropFilter: rested,
          WebkitBackdropFilter: rested,
          maskImage: EDGE_BLUR,
          WebkitMaskImage: EDGE_BLUR,
          maskComposite: 'intersect',
          WebkitMaskComposite: 'source-in',
        }}
        className="absolute inset-0"
      />

      <Thumbnail entry={opened ? pointed : undefined} />
    </nav>
  );
}
