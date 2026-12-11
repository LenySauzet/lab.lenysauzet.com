'use client';

import { useEffect, useState } from 'react';

import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

import { Heading } from '../Heading';
import { homeNeeds, loadHome } from '../Home/scene';
import { IndexRail } from '../IndexRail';
import { Info } from '../Info';
import { Stage } from '../Stage';
import { Toolbar } from '../Toolbar';

export function Shell({ slug }: { slug?: string }) {
  const entry = slug ? findEntry(slug) : undefined;
  const tone = useTone(entry);
  const [info, setInfo] = useState(false);

  useEffect(() => {
    if (!info) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && !event.defaultPrevented && setInfo(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [info]);

  return (
    <div
      className={cn(
        'fixed inset-0 grid grid-cols-[0rem_minmax(0,1fr)] transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none',
        info && 'grid-cols-[28rem_minmax(0,1fr)]',
      )}
    >
      <aside aria-label="About this experiment" inert={!info} className="flex justify-end overflow-hidden">
        {entry && <Info entry={entry} />}
      </aside>
      <main data-tone={entry ? tone : 'dark'} className="relative min-w-0 overflow-hidden">
        {entry ? (
          <>
            <Stage load={entry.load} needs={entry.meta.needs} media={entry.slug} />
            <Heading meta={entry.meta} />
          </>
        ) : (
          <>
            <Stage load={loadHome} needs={homeNeeds} />
            <h1 className="sr-only">{site.name}</h1>
          </>
        )}
        <IndexRail current={slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={info} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
    </div>
  );
}
