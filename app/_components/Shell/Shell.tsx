'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useTone } from '@/hooks/use-tone';
import { catalogue, findEntry } from '@/lib/experiments/catalogue';
import { byRecent } from '@/lib/experiments/order';
import { trackPointer } from '@/lib/stage/pointer';
import { cn } from '@/lib/utils';

import { Heading } from '../Heading';
import { homeNeeds, loadHome } from '../Home/scene';
import { IndexRail } from '../IndexRail';
import { Info } from '../Info';
import { Stage } from '../Stage';
import { Toolbar } from '../Toolbar';
import { Wipe, type Direction } from '../Wipe';

const HOME = 'home';
const ORDER = byRecent(catalogue).map((entry) => entry.slug);
const directionOf = (from: string, to: string): Direction => (ORDER.indexOf(to) > ORDER.indexOf(from) ? 'up' : 'down');

export function Shell({ children }: { children: ReactNode }) {
  const { slug } = useParams<{ slug?: string }>();
  const entry = slug ? findEntry(slug) : undefined;
  const tone = useTone(entry);
  const [info, setInfo] = useState(false);
  const [ready, setReady] = useState<string>();
  const shown = entry?.slug ?? HOME;

  useEffect(() => trackPointer(), []);

  useEffect(() => {
    if (!info) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && !event.defaultPrevented && setInfo(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [info]);

  const opened = info && !!entry;

  return (
    <div
      className={cn(
        'fixed inset-0 grid grid-cols-[0rem_minmax(0,1fr)] transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] [--info-width:clamp(34rem,42vw,48rem)] motion-reduce:transition-none',
        opened && 'grid-cols-[var(--info-width)_minmax(0,1fr)]',
      )}
    >
      <aside aria-label="About this experiment" inert={!opened} className="flex justify-end overflow-hidden">
        {entry && (
          <Wipe id={entry.slug} directionOf={directionOf} className="h-full w-(--info-width) shrink-0">
            <Info entry={entry} />
          </Wipe>
        )}
      </aside>
      <main data-tone={entry ? tone : 'dark'} className="relative min-w-0 overflow-hidden">
        <Wipe id={shown} directionOf={directionOf} held={ready !== shown} className="absolute inset-0">
          <Stage
            load={entry?.load ?? loadHome}
            needs={entry?.meta.needs ?? homeNeeds}
            media={entry?.slug}
            fade={ready === undefined}
            onReady={() => setReady(shown)}
          />
        </Wipe>
        {entry && <Heading meta={entry.meta} />}
        {children}
        <IndexRail current={slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={opened} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
    </div>
  );
}
