'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';
import { cn } from '@/lib/utils';

import { IndexRail } from '../IndexRail';
import { Info } from '../Info';
import { Stage } from '../Stage';
import { Toolbar } from '../Toolbar';

export function Shell({ slug, children }: { slug?: string; children?: ReactNode }) {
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
        'fixed inset-0 grid grid-cols-[minmax(0,1fr)_0rem] transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none',
        info && 'grid-cols-[minmax(0,1fr)_26rem]',
      )}
    >
      <main data-tone={tone} className="relative min-w-0 overflow-hidden">
        {entry ? <Stage entry={entry} /> : children}
        <IndexRail current={slug} pinned={!entry} />
        <Toolbar slug={entry?.slug} info={info} onInfo={entry && (() => setInfo((open) => !open))} />
      </main>
      <aside aria-label="About this experiment" inert={!info} className="overflow-hidden">
        {entry && <Info entry={entry} />}
      </aside>
    </div>
  );
}
