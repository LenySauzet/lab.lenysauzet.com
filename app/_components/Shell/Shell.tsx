'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useTone } from '@/hooks/use-tone';
import { useCurrent } from '@/hooks/use-current';
import { findEntry } from '@/lib/experiments/catalogue';
import { trackPointer } from '@/lib/stage/pointer';
import { cn } from '@/lib/utils';

import { Heading } from '../Heading';
import { homeNeeds, loadHome } from '../Home/scene';
import { IndexRail, IndexToggle } from '../IndexRail';
import { Info } from '../Info';
import { Stage } from '../Stage';
import { Toolbar } from '../Toolbar';

const HOME = 'home';

export function Shell({ children }: { children: ReactNode }) {
  const { slug } = useParams<{ slug?: string }>();
  const entry = slug ? findEntry(slug) : undefined;
  const tone = useTone(entry);
  const [info, setInfo] = useState(false);
  const heading = useCurrent((state) => state.heading);
  const shown = entry?.slug ?? HOME;

  useEffect(() => trackPointer(), []);

  useEffect(() => useCurrent.setState({ heading: undefined }), [shown]);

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
        {entry && <Info key={entry.slug} entry={entry} />}
      </aside>
      <main data-tone={entry ? tone : 'dark'} className="relative min-w-0 overflow-hidden">
        <Stage key={shown} id={shown} load={entry?.load ?? loadHome} needs={entry?.meta.needs ?? homeNeeds} media={entry?.slug} />
        {entry && (
          <header className="absolute top-[1.125rem] left-3.5 z-40 flex items-center gap-2">
            <IndexToggle />
            <Heading meta={entry.meta} />
          </header>
        )}
        {children}
        <IndexRail current={heading ?? slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={opened} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
    </div>
  );
}
