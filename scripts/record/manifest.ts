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

export function sweep(retired: readonly string[], kept: readonly Recordings[]) {
  const used = new Set(kept.flatMap(filesOf));
  return {
    gone: retired.filter((file) => !used.has(file)),
    waiting: retired.filter((file) => used.has(file)),
  };
}
