'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';
import { cn } from '@/lib/utils';

import { Heading } from '../Heading';
import { homeNeeds, loadHome } from '../Home/scene';
import { IndexRail } from '../IndexRail';
import { Info } from '../Info';
import { Stage } from '../Stage';
import { Toolbar } from '../Toolbar';

export function Shell({ children }: { children: ReactNode }) {
  const { slug } = useParams<{ slug?: string }>();
  const entry = slug ? findEntry(slug) : undefined;
  const tone = useTone(entry);
  const [info, setInfo] = useState(false);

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
        'fixed inset-0 grid grid-cols-[0rem_minmax(0,1fr)] transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] [--info-width:clamp(30rem,34vw,38rem)] motion-reduce:transition-none',
        opened && 'grid-cols-[var(--info-width)_minmax(0,1fr)]',
      )}
    >
      <aside aria-label="About this experiment" inert={!opened} className="flex justify-end overflow-hidden">
        {entry && <Info entry={entry} />}
      </aside>
      <main data-tone={entry ? tone : 'dark'} className="relative min-w-0 overflow-hidden">
        {entry ? (
          <Stage key={entry.slug} load={entry.load} needs={entry.meta.needs} media={entry.slug} />
        ) : (
          <Stage key="home" load={loadHome} needs={homeNeeds} />
        )}
        {entry && <Heading meta={entry.meta} />}
        {children}
        <IndexRail current={slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={opened} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
    </div>
  );
}
