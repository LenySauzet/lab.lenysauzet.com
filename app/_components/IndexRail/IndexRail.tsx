'use client';

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { Badge } from '@/components/ui/badge';
import { useStored } from '@/hooks/use-stored';
import { catalogue } from '@/lib/experiments/catalogue';
import { byCollection, byRecent, collectionsIn, isNew } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { fadeRamp } from '@/lib/fade';
import { cn } from '@/lib/utils';

import { rowTicks, tickCount, tickTop } from './rail';
import { EntryRow, Row, Title } from './Row';
import { Thumbnail } from './Thumbnail';
import { useCascade, walkDuration } from './use-cascade';

const SORTS = ['recent', 'collection'] as const;
const OPEN_DELAY = 120;
const VEIL_BLUR = 14;
const VEIL_MARGIN = 120;
const THUMBNAIL_GAP = 24;
const RAMP = fadeRamp('to right', 28);
const VEIL = { duration: 0.5, ease: [0.22, 0.61, 0.36, 1] } as const;
const AT_ONCE = { duration: 0 } as const;

const unsubscribed = () => () => {};
const todayOf = () => new Date().toISOString().slice(0, 10);

type Line =
  | { key: string; kind: 'sort' }
  | { key: string; kind: 'collection'; label: string }
  | { key: string; kind: 'entry'; entry: Entry; nested: boolean };

function linesOf(sort: (typeof SORTS)[number], sortable: boolean): Line[] {
  const head: Line[] = sortable ? [{ key: 'sort', kind: 'sort' }] : [];
  if (!sortable || sort === 'recent') {
    return [...head, ...byRecent(catalogue).map((entry): Line => ({ key: entry.slug, kind: 'entry', entry, nested: false }))];
  }
  return [
    ...head,
    ...byCollection(catalogue).flatMap(({ collection, entries }): Line[] => [
      { key: `collection:${collection}`, kind: 'collection', label: collection },
      ...entries.map((entry): Line => ({ key: entry.slug, kind: 'entry', entry, nested: true })),
    ]),
  ];
}

interface IndexRailProps {
  current?: string;
  pinned?: boolean;
}

export function IndexRail({ current, pinned = false }: IndexRailProps) {
  const [sort, setSort] = useStored('lab:index-sort', SORTS, 'recent');
  const [near, setNear] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pointed, setPointed] = useState<Entry>();
  const [height, setHeight] = useState(0);
  const [widest, setWidest] = useState(0);
  const field = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const still = Boolean(useReducedMotion());
  const today = useSyncExternalStore(unsubscribed, todayOf, () => undefined);

  const sortable = collectionsIn(catalogue).length > 1;
  const lines = useMemo(() => linesOf(sort, sortable), [sort, sortable]);
  const keys = useMemo(() => lines.map((line) => line.key), [lines]);
  const opened = pinned || near || focused;
  const cascade = useCascade(keys, opened, still);

  const count = tickCount(height);
  const placed = rowTicks(count, lines.length);
  const taken = new Set(placed);

  const veil = useMotionValue(0);
  const backdrop = useTransform(veil, (shown) => (shown === 0 ? 'none' : `blur(${(shown * VEIL_BLUR).toFixed(2)}px)`));

  useEffect(() => {
    const running = animate(veil, opened ? 1 : 0, still ? AT_ONCE : { ...VEIL, delay: opened ? 0 : walkDuration(keys.length) });
    return () => running.stop();
  }, [opened, still, veil, keys.length]);

  useEffect(() => {
    const node = field.current;
    if (!node) return;
    const resized = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    resized.observe(node);
    return () => resized.disconnect();
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const node = field.current;
      if (!node) return;
      const left = node.getBoundingClientRect().left;
      const reaches = [...node.querySelectorAll('[data-title]')].map((title) => title.getBoundingClientRect().right - left);
      setWidest(reaches.length ? Math.round(Math.max(...reaches)) : 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [lines, height]);

  const clearOf = useCallback(
    () => (field.current?.getBoundingClientRect().left ?? 0) + widest + THUMBNAIL_GAP,
    [widest],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const approach = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNear(true), OPEN_DELAY);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setNear(false);
    setPointed(undefined);
  };

  return (
    <nav
      aria-label="Experiments"
      onPointerLeave={leave}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      style={{ width: widest ? widest + VEIL_MARGIN : undefined }}
      className="pointer-events-none absolute inset-y-0 left-0 z-30"
    >
      <div aria-hidden className="absolute inset-y-0 left-0 w-20">
        <div className="absolute inset-0 backdrop-blur-[6px]" style={{ maskImage: RAMP, WebkitMaskImage: RAMP }} />
        <div className="absolute inset-0 bg-ink-ground/40" style={{ maskImage: RAMP, WebkitMaskImage: RAMP }} />
      </div>
      <div aria-hidden className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          style={{ backdropFilter: backdrop, WebkitBackdropFilter: backdrop, maskImage: RAMP, WebkitMaskImage: RAMP }}
        />
        <motion.div className="absolute inset-0 bg-ink-ground" style={{ opacity: veil, maskImage: RAMP, WebkitMaskImage: RAMP }} />
      </div>

      <div onPointerEnter={approach} className="pointer-events-auto absolute inset-y-0 left-0 w-12" />
      <div
        style={{ width: widest || undefined }}
        className={cn('absolute inset-y-0 left-0', opened ? 'pointer-events-auto' : 'pointer-events-none')}
      />

      <div ref={field} className="absolute inset-x-0 inset-y-24">
        {Array.from({ length: count }, (_, tick) =>
          taken.has(tick) ? null : (
            <span
              key={tick}
              aria-hidden
              style={{ top: tickTop(tick, count, height) }}
              className="absolute left-5 h-px w-2 -translate-y-1/2 bg-ink-faint"
            />
          ),
        )}

        {height > 0 &&
          lines.map((line, index) => {
            const tick = placed[index];
            const shown = cascade.get(line.key);
            if (!shown || tick === undefined) return null;
            const top = tickTop(tick, count, height);

            if (line.kind === 'sort') {
              return (
                <button
                  key={line.key}
                  type="button"
                  onClick={() => setSort(sort === 'recent' ? 'collection' : 'recent')}
                  style={{ top }}
                  className={cn(
                    'group/sort absolute left-0 flex h-7 -translate-y-1/2 items-center gap-3 rounded-sm pr-3 pl-5 outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    opened ? 'pointer-events-auto' : 'pointer-events-none',
                  )}
                >
                  <span className="h-px w-4 shrink-0 bg-ink-faint" />
                  <Title shown={shown} className="text-ink-muted group-hover/sort:text-ink">
                    Sorted by {sort}
                  </Title>
                </button>
              );
            }

            if (line.kind === 'collection') {
              return (
                <Row key={line.key} top={top} shown={shown} tick="w-4 bg-ink">
                  <span className="text-ink-muted">{line.label}</span>
                </Row>
              );
            }

            const { entry } = line;
            return (
              <EntryRow
                key={line.key}
                href={`/${entry.slug}`}
                top={top}
                shown={shown}
                here={entry.slug === current}
                pointed={pointed === entry}
                nested={line.nested}
                live={opened}
                onPoint={(on) => setPointed((was) => (on ? entry : was === entry ? undefined : was))}
                badge={
                  today && isNew(entry.meta.date, today) ? (
                    <Badge className="h-[1.125rem] rounded-md px-1.5 font-mono text-[0.5625rem] [text-shadow:none]">New</Badge>
                  ) : undefined
                }
              >
                {entry.meta.title}
              </EntryRow>
            );
          })}
      </div>

      <Thumbnail entry={opened ? pointed : undefined} clearOf={clearOf} />
    </nav>
  );
}
