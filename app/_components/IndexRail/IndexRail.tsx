'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { useStored } from '@/hooks/use-stored';
import { catalogue } from '@/lib/experiments/catalogue';
import { byCollection, byRecent, collectionsIn, isNew } from '@/lib/experiments/order';
import type { Entry } from '@/lib/experiments/types';
import { cn } from '@/lib/utils';

import { Thumbnail } from './Thumbnail';

const SORTS = ['recent', 'collection'] as const;
const unsubscribed = () => () => {};
const todayOf = () => new Date().toISOString().slice(0, 10);
const OPEN_DELAY = 120;

interface IndexRailProps {
  current?: string;
  pinned?: boolean;
}

export function IndexRail({ current, pinned = false }: IndexRailProps) {
  const [sort, setSort] = useStored('lab:index-sort', SORTS, 'recent');
  const [near, setNear] = useState(false);
  const [hovered, setHovered] = useState<Entry>();
  const today = useSyncExternalStore(unsubscribed, todayOf, () => undefined);
  const timer = useRef<number>(undefined);
  const sortable = collectionsIn(catalogue).length > 1;
  const groups = useMemo(
    () => (sortable && sort === 'collection' ? byCollection(catalogue) : [{ collection: undefined, entries: byRecent(catalogue) }]),
    [sort, sortable],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const approach = () => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNear(true), OPEN_DELAY);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setNear(false);
    setHovered(undefined);
  };

  const open = pinned || near;

  return (
    <nav
      aria-label="Experiments"
      data-open={open || undefined}
      onPointerLeave={leave}
      className="group/index pointer-events-none absolute inset-y-0 left-0 z-30 flex items-center"
    >
      <div onPointerEnter={approach} className="pointer-events-auto absolute inset-y-0 left-0 w-12" />

      <div
        className={cn(
          'relative flex max-h-full flex-col gap-1 overflow-y-auto py-24 pr-8 pl-5 [scrollbar-width:none]',
          open && 'pointer-events-auto',
        )}
      >
        {sortable && (
          <div className="mb-3 flex gap-3 opacity-0 transition-opacity group-focus-within/index:opacity-100 group-data-open/index:opacity-100">
            {SORTS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={sort === option}
                onClick={() => setSort(option)}
                className="halo rounded-sm font-mono text-[0.625rem] tracking-wider text-ink-muted uppercase hover:text-ink focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-ink"
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {groups.map(({ collection, entries }) => (
          <ul key={collection ?? 'all'} aria-label={collection} className="flex flex-col gap-1 not-first:mt-4">
            {collection && (
              <li
                aria-hidden
                className="halo pl-8 font-mono text-[0.625rem] tracking-wider text-ink-muted uppercase opacity-0 transition-opacity group-focus-within/index:opacity-100 group-data-open/index:opacity-100"
              >
                {collection}
              </li>
            )}
            {entries.map((entry) => {
              const here = entry.slug === current;
              return (
                <li key={entry.slug}>
                  <Link
                    href={`/${entry.slug}`}
                    aria-current={here ? 'page' : undefined}
                    onPointerEnter={() => setHovered(entry)}
                    onPointerLeave={() => setHovered(undefined)}
                    className="group/entry flex h-6 items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        'h-px w-3 shrink-0 bg-ink-faint transition-[width,background-color] duration-150 group-hover/entry:w-5 group-hover/entry:bg-ink motion-reduce:transition-none',
                        here && 'w-5 bg-primary group-hover/entry:bg-primary',
                      )}
                    />
                    <span
                      className={cn(
                        'halo flex items-center gap-2 text-sm whitespace-nowrap text-ink-muted opacity-0 transition-opacity duration-200 group-hover/entry:text-ink group-focus-within/index:opacity-100 group-data-open/index:opacity-100 motion-reduce:transition-none',
                        here && 'text-ink',
                      )}
                    >
                      {entry.meta.title}
                      {today && sort === 'recent' && isNew(entry.meta.date, today) && (
                        <span className="font-mono text-[0.5625rem] tracking-wider text-primary uppercase">New</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      <Thumbnail entry={open ? hovered : undefined} />
    </nav>
  );
}
