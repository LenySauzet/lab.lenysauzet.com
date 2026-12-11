'use client';

import { useTone } from '@/hooks/use-tone';
import { findEntry } from '@/lib/experiments/catalogue';

import { Stage } from '../../../_components/Stage';

export function Preview({ slug }: { slug: string }) {
  const entry = findEntry(slug);
  const tone = useTone(entry);
  return <main data-tone={tone} className="fixed inset-0">{entry && <Stage load={entry.load} needs={entry.meta.needs} id={entry.slug} media={entry.slug} />}</main>;
}
