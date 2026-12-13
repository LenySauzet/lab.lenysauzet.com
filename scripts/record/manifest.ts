import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { Recording, Recordings } from '@/lib/cdn';

export const ASSETS = {
  poster: 'jpg',
  thumbnail: 'jpg',
  video: 'mp4',
  preview: 'mp4',
} as const satisfies Record<keyof Omit<Recording, 'fingerprint'>, string>;

export type Asset = keyof typeof ASSETS;

const SHARED = new Set(['@lab/kit']);

export function workspaceOf(root: string, dir: string): string[] {
  const manifest = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));
  const linked = Object.keys(manifest.dependencies ?? {}).filter((name) => name.startsWith('@lab/') && !SHARED.has(name));
  return [dir, ...linked.flatMap((name) => workspaceOf(root, `packages/${name.slice('@lab/'.length)}`))];
}

function filesIn(root: string, dir: string): string[] {
  const path = join(root, dir);
  if (!existsSync(path)) return [];
  return readdirSync(path, { recursive: true, encoding: 'utf8' })
    .filter((file) => !file.split('/').includes('node_modules'))
    .map((file) => join(path, file))
    .filter((file) => statSync(file).isFile())
    .map((file) => relative(root, file));
}

export function fingerprintOf(root: string, sources: readonly string[], settings: unknown) {
  const hash = createHash('sha256').update(JSON.stringify(settings));
  for (const file of [...new Set(sources.flatMap((dir) => filesIn(root, dir)))].sort()) {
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

const filesOf = (recordings: Recordings) =>
  Object.entries(recordings).flatMap(([name, recording]) =>
    recording ? (Object.keys(ASSETS) as Asset[]).map((asset) => `${name}/${recording[asset]}`) : [],
  );

export function retiredIn(history: readonly Recordings[], kept: readonly Recordings[]) {
  const used = new Set(kept.flatMap(filesOf));
  return [...new Set(history.flatMap(filesOf))].filter((file) => !used.has(file)).sort();
}
