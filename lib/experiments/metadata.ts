import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { mediaOf } from '@/lib/cdn';
import { findEntry } from '@/lib/experiments/catalogue';
import { markdownOf } from '@/lib/seo/markdown';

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
    alternates: { canonical: `/${slug}`, types: { 'text/markdown': markdownOf(slug) } },
    openGraph: { title, description: summary, url: `/${slug}`, images: [mediaOf(slug).poster] },
    twitter: { card: 'summary_large_image' },
    ...((draft || preview) && { robots: { index: false } }),
  };
}
