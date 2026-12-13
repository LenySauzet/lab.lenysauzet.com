import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Recordings } from '@/lib/cdn';

import { fingerprintOf, workspaceOf } from './manifest';
import { encodeArgs, RECORDING, SCENE_ONLY, stillArgs } from './plan';
import { run } from './shell';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const MANIFEST = 'lib/recordings.json';
const RETIRED = 'scripts/record/retired.json';

export interface Scene {
  name: string;
  path: string;
  alone?: boolean;
  sources: string[];
}

const SETTINGS = {
  RECORDING,
  SCENE_ONLY,
  encode: encodeArgs({ video: 'video', preview: 'preview' }),
  still: stillArgs('still', { poster: 'poster', thumbnail: 'thumbnail' }),
};

const slugs = readdirSync(join(ROOT, 'experiments'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

export const scenes: Scene[] = [
  { name: 'home', path: '/', alone: true, sources: ['app/_components/Home', ...workspaceOf(ROOT, 'packages/specimen')] },
  ...slugs.map((slug) => ({ name: slug, path: `/${slug}/preview`, sources: workspaceOf(ROOT, `experiments/${slug}`) })),
];

export async function fingerprints() {
  const entries = await Promise.all(
    scenes.map(async ({ name, sources }) => {
      const listed = await run(ROOT, 'git', 'ls-files', '--cached', '--others', '--exclude-standard', '--', ...sources);
      return [name, fingerprintOf(ROOT, listed.split('\n').filter(Boolean), SETTINGS)] as const;
    }),
  );
  return Object.fromEntries(entries);
}

const read = <T>(file: string): T => JSON.parse(readFileSync(join(ROOT, file), 'utf8'));
const write = (file: string, value: unknown) => writeFileSync(join(ROOT, file), `${JSON.stringify(value, null, 2)}\n`);

export const readRecordings = () => read<Recordings>(MANIFEST);
export const writeRecordings = (recordings: Recordings) => write(MANIFEST, recordings);
export const readRetired = () => read<string[]>(RETIRED);
export const writeRetired = (files: string[]) => write(RETIRED, [...new Set(files)].sort());

export async function publishedRecordings() {
  await run(ROOT, 'git', 'fetch', '--quiet', '--prune', 'origin');
  const refs = (await run(ROOT, 'git', 'for-each-ref', '--format=%(refname)', 'refs/remotes/origin')).split('\n').filter(Boolean);
  const shown = await Promise.all(
    refs.map((ref) =>
      run(ROOT, 'git', 'show', `${ref}:${MANIFEST}`).then(
        (text) => JSON.parse(text) as Recordings,
        () => ({}),
      ),
    ),
  );
  return shown;
}
