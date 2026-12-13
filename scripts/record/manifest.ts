import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Media, Recordings } from '@/lib/cdn';

export const ASSETS = {
  poster: 'jpg',
  thumbnail: 'jpg',
  video: 'mp4',
  preview: 'mp4',
} as const satisfies Record<keyof Media, string>;

export type Asset = keyof typeof ASSETS;

export const ASSET_NAMES = Object.keys(ASSETS) as Asset[];

const SHARED = new Set(['@lab/kit']);

export function workspaceOf(root: string, dir: string): string[] {
  const manifest = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));
  const linked = Object.keys(manifest.dependencies ?? {}).filter((name) => name.startsWith('@lab/') && !SHARED.has(name));
  return [dir, ...linked.flatMap((name) => workspaceOf(root, `packages/${name.slice('@lab/'.length)}`))];
}

export function fingerprintOf(root: string, files: readonly string[], settings: unknown) {
  const hash = createHash('sha256').update(JSON.stringify(settings));
  for (const file of [...new Set(files)].sort()) {
    hash
      .update(file)
      .update('\0')
      .update(readFileSync(join(root, file)))
      .update('\0');
  }
  return hash.digest('hex').slice(0, 16);
}

export const contentName = (asset: Asset, bytes: Uint8Array) =>
  `${asset}-${createHash('sha256').update(bytes).digest('hex').slice(0, 10)}.${ASSETS[asset]}`;

export const staleIn = (recordings: Recordings, fingerprints: Record<string, string>) =>
  Object.keys(fingerprints).filter((name) => recordings[name]?.fingerprint !== fingerprints[name]);

export const filesOf = (recordings: Recordings) =>
  Object.entries(recordings).flatMap(([name, recording]) =>
    recording ? ASSET_NAMES.map((asset) => `${name}/${recording[asset]}`) : [],
  );

const GRACE = 7 * 24 * 60 * 60 * 1000;

export const PREFIX = 'lab/';

export interface Stored {
  key: string;
  uploaded: Date;
}

export function doomed(objects: readonly Stored[], kept: readonly Recordings[], now: Date) {
  const used = new Set(kept.flatMap(filesOf).map((file) => `${PREFIX}${file}`));
  return objects
    .filter(({ key, uploaded }) => key.startsWith(PREFIX) && !used.has(key) && now.getTime() - uploaded.getTime() > GRACE)
    .map(({ key }) => key)
    .sort();
}
