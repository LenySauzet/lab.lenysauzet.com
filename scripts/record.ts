import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import type { Browser } from 'playwright';

import type { Recording, Recordings } from '@/lib/cdn';

import { put, remove } from './record/bucket';
import { ASSET_NAMES, contentName, filesOf, staleIn, sweep, type Asset } from './record/manifest';
import {
  fingerprints,
  publishedRecordings,
  readRecordings,
  readRetired,
  ROOT,
  scenes,
  writeRecordings,
  writeRetired,
  type Scene,
} from './record/repo';
import { run } from './record/shell';

const PORT = 4799;
const URL = `http://localhost:${PORT}`;

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const named = args.filter((arg) => !arg.startsWith('--'));

const unknown = named.filter((name) => !scenes.some((scene) => scene.name === name));
if (unknown.length) throw new Error(`Unknown: ${unknown.join(', ')}`);

const recordings = readRecordings();
const current = await fingerprints();
const stale = staleIn(recordings, current);

async function tidy(published: Recordings[]) {
  const { gone, waiting } = sweep(readRetired(), [...published, recordings]);
  for (const file of gone) await remove(ROOT, file);
  writeRetired(waiting);
  if (gone.length) console.log(`Deleted ${gone.length} retired files.`);
}

async function retire(published: Recordings[], superseded: string[]) {
  const { gone, waiting } = sweep(superseded, [...published, recordings]);
  for (const file of gone) await remove(ROOT, file);
  writeRetired([...readRetired(), ...waiting]);
}

async function upload(scene: Scene, files: Record<Asset, string>): Promise<Recording> {
  const names = Object.fromEntries(ASSET_NAMES.map((asset) => [asset, contentName(asset, readFileSync(files[asset]))])) as Record<
    Asset,
    string
  >;
  const uploaded: string[] = [];
  try {
    for (const asset of ASSET_NAMES) {
      await put(ROOT, `${scene.name}/${names[asset]}`, files[asset]);
      uploaded.push(`${scene.name}/${names[asset]}`);
    }
  } catch (error) {
    for (const file of uploaded) await remove(ROOT, file).catch(() => undefined);
    throw error;
  }
  return { fingerprint: current[scene.name], ...names };
}

async function served() {
  for (let tries = 0; tries < 100; tries++) {
    if ((await fetch(URL).catch(() => undefined))?.ok) return;
    await sleep(100);
  }
  throw new Error('The server did not start');
}

async function each(chosen: Scene[], work: (browser: Browser, scene: Scene, dir: string) => Promise<string>) {
  console.log('Building…');
  await run(ROOT, 'bun', 'run', 'build');
  const server = spawn(join(ROOT, 'node_modules/.bin/next'), ['start', '-p', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  const { chromium } = await import('playwright');
  let failed = 0;
  try {
    await served();
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
      for (const scene of chosen) {
        const started = performance.now();
        const dir = mkdtempSync(join(tmpdir(), `lab-${scene.name}-`));
        let outcome: string;
        try {
          outcome = `${await work(browser, scene, dir)} (${((performance.now() - started) / 1000).toFixed(0)} s)`;
        } catch (error) {
          failed++;
          outcome = `FAILED: ${(error as Error).message.split('\n')[0]}`;
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
        console.log(`${scene.name.padEnd(16)} ${outcome}`);
      }
    } finally {
      await browser.close();
    }
  } finally {
    server.kill();
  }
  console.log(failed ? `${failed} of ${chosen.length} failed.` : `All ${chosen.length} done.`);
  if (failed) process.exit(1);
}

if (flag('stale')) {
  for (const name of stale) console.log(`::warning::${name} changed since it was last recorded: run \`bun run record\``);
  process.exit(0);
}

const pick = (fallback: (scene: Scene) => boolean) =>
  scenes.filter((scene) => (named.length ? named.includes(scene.name) : fallback(scene)));

if (flag('check')) {
  const { check } = await import('./record/film');
  await each(
    pick(() => true),
    async (browser, scene, dir) => {
      await check(browser, URL, scene, dir);
      return 'runs';
    },
  );
  process.exit(0);
}

const published = await publishedRecordings();
await tidy(published);
if (flag('prune')) process.exit(0);

const chosen = pick((scene) => flag('all') || stale.includes(scene.name));
if (!chosen.length) {
  console.log('Every recording is up to date.');
  process.exit(0);
}

const { film } = await import('./record/film');
await each(chosen, async (browser, scene, dir) => {
  const recording = await upload(scene, await film(browser, URL, scene, dir));
  const previous = recordings[scene.name];
  recordings[scene.name] = recording;
  writeRecordings(recordings);
  if (previous) await retire(published, filesOf({ [scene.name]: previous }));
  return 'recorded';
});
