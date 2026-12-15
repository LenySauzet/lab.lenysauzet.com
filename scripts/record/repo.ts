import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Recordings } from '@/lib/cdn';

import { fingerprintOf, workspaceOf } from './manifest';
import { CROSSFADE, encodeArgs, LOOP_FRAMES, masterArgs, RECORDING, SCENE_ONLY, stillArgs } from './plan';
import { run } from './shell';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const MANIFEST = 'lib/recordings.json';

export interface Scene {
  name: string;
  path: string;
  alone?: boolean;
  demo?: boolean;
  sources: string[];
}

const DEMO_SOURCES = ['lib/demo', 'app/_components/Demo'];

const SETTINGS = {
  RECORDING,
  SCENE_ONLY,
  master: masterArgs('master'),
  encode: [CROSSFADE, { kind: 'dip', background: 'background' } as const].map((seam) =>
    encodeArgs('master', { video: 'video', preview: 'preview' }, LOOP_FRAMES, seam),
  ),
  still: stillArgs('still', { poster: 'poster', thumbnail: 'thumbnail' }),
};

const slugs = readdirSync(join(ROOT, 'experiments'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

export const scenes: Scene[] = [
  { name: 'home', path: '/', alone: true, sources: ['app/_components/Home', ...workspaceOf(ROOT, 'packages/specimen')] },
  ...slugs.map((slug) => {
    const demo = existsSync(join(ROOT, 'experiments', slug, 'demo.ts'));
    const sources = workspaceOf(ROOT, `experiments/${slug}`);
    return demo
      ? { name: slug, path: `/${slug}/preview?demo`, demo, sources: [...sources, ...DEMO_SOURCES] }
      : { name: slug, path: `/${slug}/preview`, sources };
  }),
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
