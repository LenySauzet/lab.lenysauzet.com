'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { HOME, useShownEntry } from '@/hooks/use-shown-entry';
import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';
import { trackPointer } from '@/lib/stage/pointer';
import { cn } from '@/lib/utils';

import { Heading } from '../Heading';
import { homeNeeds, loadHome } from '../Home/scene';
import { IndexRail, IndexToggle } from '../IndexRail';
import { Info } from '../Info';
import { Scenes, Stage } from '../Stage';
import { Toolbar } from '../Toolbar';

const CORNER = 'radial-gradient(ellipse 100% 100% at 0 0, black 20%, transparent 100%)';

export function Shell({ children }: { children: ReactNode }) {
  const { slug } = useParams<{ slug?: string }>();
  const entry = slug ? findEntry(slug) : undefined;
  const [info, setInfo] = useState(false);
  const shown = useShownEntry();
  const tone = useTone(shown.entry);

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
        {entry && <Info entry={entry} />}
      </aside>
      <main data-tone={shown.entry ? tone : 'dark'} className="relative min-w-0 overflow-hidden">
        <Scenes id={entry?.slug ?? HOME}>
          <Stage
            id={entry?.slug ?? HOME}
            load={entry?.load ?? loadHome}
            needs={entry?.meta.needs ?? homeNeeds}
            media={entry?.slug}
          />
        </Scenes>
        {entry && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 z-40 h-36 w-[28rem] bg-ink-halo/60 backdrop-blur-[6px]"
              style={{ maskImage: CORNER, WebkitMaskImage: CORNER }}
            />
            <header className="absolute top-[1.125rem] left-3.5 z-40 flex items-center gap-2">
              <IndexToggle />
              <Heading meta={entry.meta} />
            </header>
          </>
        )}
        {children}
        <IndexRail current={slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={opened} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
    </div>
  );
}
