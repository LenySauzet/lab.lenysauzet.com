import { COLLECTIONS, type Collection } from '@lab/kit';

import type { Described, Entry } from './types';

const DAY = 86_400_000;

const NEW_FOR_DAYS = 30;

export const published = (entries: readonly Entry[], drafts: boolean) => entries.filter((entry) => drafts || !entry.meta.draft);

export const byRecent = <E extends Described>(entries: readonly E[]) =>
  [...entries].sort((a, b) => b.meta.date.localeCompare(a.meta.date) || a.meta.title.localeCompare(b.meta.title));

export const byCollection = <E extends Described>(entries: readonly E[]) =>
  COLLECTIONS.map((collection) => ({
    collection,
    entries: byRecent(entries.filter((entry) => entry.meta.collection === collection)),
  })).filter((group) => group.entries.length > 0);

export const collectionsIn = (entries: readonly Entry[]): Collection[] => [
  ...new Set(entries.map((entry) => entry.meta.collection)),
];

export function neighbours(entries: readonly Entry[], slug: string) {
  const ordered = byRecent(entries);
  const at = ordered.findIndex((entry) => entry.slug === slug);
  if (at === -1 || ordered.length < 2) return {};
  return { newer: ordered.at(at - 1), older: ordered[(at + 1) % ordered.length] };
}

export const isNew = (date: string, today: string) => Date.parse(today) - Date.parse(date) < NEW_FOR_DAYS * DAY;
