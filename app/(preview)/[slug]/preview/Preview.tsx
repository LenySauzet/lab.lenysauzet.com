'use client';

import { useWanted } from '@/hooks/use-stage';
import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';
import { loaders } from '@/lib/experiments/loaders.generated';

import { Stage } from '../../../_components/Stage';

export function Preview({ slug }: { slug: string }) {
  const entry = findEntry(slug);
  const tone = useTone(entry);
  useWanted(slug);
  return (
    <main data-tone={tone} className="fixed inset-0">
      {entry && <Stage key={entry.slug} load={loaders[entry.slug]} needs={entry.meta.needs} id={entry.slug} media={entry.slug} />}
    </main>
  );
}
