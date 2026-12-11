import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { mediaOf } from '@/lib/cdn';
import { findEntry } from '@/lib/experiments/catalogue';

export const entryOrNotFound = async (params: Promise<{ slug: string }>) => {
  const entry = findEntry((await params).slug);
  if (!entry) notFound();
  return entry;
};

export function metadataOf(slug: string, preview: boolean): Metadata {
  const entry = findEntry(slug);
  if (!entry) return {};
  const { title, summary, draft } = entry.meta;
  return {
    title,
    description: summary,
    alternates: { canonical: `/${slug}` },
    openGraph: { title, description: summary, url: `/${slug}`, images: [mediaOf(slug).poster] },
    ...((draft || preview) && { robots: { index: false } }),
  };
}
