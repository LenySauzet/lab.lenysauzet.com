import type { Recordings } from '@/lib/cdn';

import { PREFIX } from './bucket';
import { filesOf } from './manifest';

const DAY = 24 * 60 * 60 * 1000;
const GRACE = 7 * DAY;
const ROLLBACK = 30 * DAY;
const RELEASES = 5;

export interface Stored {
  key: string;
  uploaded: Date;
}

export interface Release {
  sha: string;
  created: Date;
}

export const retained = (releases: readonly Release[], now: Date) =>
  [...releases]
    .sort((a, b) => b.created.getTime() - a.created.getTime())
    .filter(({ created }, index) => index < RELEASES || now.getTime() - created.getTime() < ROLLBACK)
    .map(({ sha }) => sha);

export function doomed(objects: readonly Stored[], kept: readonly Recordings[], now: Date) {
  const used = new Set(kept.flatMap(filesOf).map((file) => `${PREFIX}${file}`));
  return objects
    .filter(({ key, uploaded }) => key.startsWith(PREFIX) && !used.has(key) && now.getTime() - uploaded.getTime() > GRACE)
    .map(({ key }) => key)
    .sort();
}
