import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { chromium, type Browser } from 'playwright';

import type { Recording, Recordings } from '@/lib/cdn';

import { capture, type Target } from './record/capture';
import { ASSETS, contentName, fingerprintOf, retiredIn, staleIn, workspaceOf, type Asset } from './record/manifest';
import { encodeArgs, FADE_FRAMES, FRAMES, isBlank, RECORDING, stillArgs } from './record/plan';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MANIFEST = join(ROOT, 'lib/recordings.json');
const BUCKET = 'lenysauzet-assets';
const PORT = 4799;
const ORIGIN = `http://localhost:${PORT}`;
const TYPES = { jpg: 'image/jpeg', mp4: 'video/mp4' } as const;

function finished(child: ChildProcess) {
  let output = '';
  child.stdout?.on('data', (chunk) => (output += chunk));
  child.stderr?.on('data', (chunk) => (output += chunk));
  return new Promise<string>((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve(output) : reject(new Error(`${child.spawnfile} failed: ${output.trim()}`)),
    );
  });
}

const run = (command: string[]) => finished(spawn(command[0], command.slice(1), { cwd: ROOT }));

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const named = args.filter((arg) => !arg.startsWith('--'));

const slugs = readdirSync(join(ROOT, 'experiments'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const targets: (Target & { sources: string[] })[] = [
  { name: 'home', path: '/', alone: true, sources: ['app/_components/Home', ...workspaceOf(ROOT, 'packages/specimen')] },
  ...slugs.map((slug) => ({ name: slug, path: `/${slug}/preview`, sources: workspaceOf(ROOT, `experiments/${slug}`) })),
];

const recordings: Recordings = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const fingerprints = Object.fromEntries(targets.map(({ name, sources }) => [name, fingerprintOf(ROOT, sources, RECORDING)]));
const stale = staleIn(recordings, fingerprints);

if (flag('stale')) {
  for (const name of stale) console.log(`::warning::${name} changed since it was last recorded: run \`bun run record\``);
  process.exit(0);
}

if (flag('prune')) {
  const show = (revision: string) => finished(spawn('git', ['show', `${revision}:lib/recordings.json`], { cwd: ROOT }));
  const revisions = (await run(['git', 'log', '--all', '--format=%H', '--', 'lib/recordings.json'])).split('\n').filter(Boolean);
  const history = await Promise.all(revisions.map(async (revision) => JSON.parse(await show(revision)) as Recordings));
  await run(['git', 'fetch', '--quiet', 'origin', 'main']);
  const main = JSON.parse(await show('origin/main').catch(() => '{}')) as Recordings;
  const retired = retiredIn(history, [main, recordings]);
  for (const file of retired) await run(['bunx', 'wrangler', 'r2', 'object', 'delete', `${BUCKET}/lab/${file}`, '--remote']);
  console.log(retired.length ? `Deleted ${retired.join(', ')}` : 'Nothing to delete.');
  process.exit(0);
}

const unknown = named.filter((name) => !targets.some((target) => target.name === name));
if (unknown.length) throw new Error(`Unknown: ${unknown.join(', ')}`);

const check = flag('check');
const chosen = targets.filter(({ name }) => (named.length ? named.includes(name) : check || flag('all') || stale.includes(name)));
if (!chosen.length) {
  console.log('Every recording is up to date.');
  process.exit(0);
}

async function luma(png: string) {
  const stats = await run(['ffmpeg', '-i', png, '-vf', 'signalstats,metadata=print:file=-', '-f', 'null', '-']);
  const read = (key: string) => Number(stats.match(new RegExp(`signalstats\\.${key}=(\\d+)`))?.[1]);
  return { darkest: read('YMIN'), brightest: read('YMAX') };
}

async function record(browser: Browser, target: Target, dir: string) {
  const files = Object.fromEntries(
    (Object.keys(ASSETS) as Asset[]).map((asset) => [asset, join(dir, `${asset}.${ASSETS[asset]}`)]),
  ) as Record<Asset, string>;
  const still = join(dir, 'still.png');
  const frames = check ? 1 : FRAMES;
  const encoder = check ? undefined : spawn('ffmpeg', encodeArgs(files), { cwd: ROOT });
  const encoded = encoder && finished(encoder);
  try {
    await capture(browser, ORIGIN, target, frames, (png, index) => {
      if (index === (check ? 0 : FADE_FRAMES)) writeFileSync(still, png);
      if (encoder?.stdin?.write(png) === false) return new Promise((drained) => encoder.stdin?.once('drain', drained));
    });
  } finally {
    encoder?.stdin?.end();
  }
  await encoded;
  const { darkest, brightest } = await luma(still);
  if (isBlank(darkest, brightest)) throw new Error('the frame is blank');
  if (check) return undefined;
  await run(['ffmpeg', ...stillArgs(still, files)]);

  const recording = { fingerprint: fingerprints[target.name] } as Recording;
  for (const asset of Object.keys(ASSETS) as Asset[]) {
    const name = contentName(asset, readFileSync(files[asset]));
    await run([
      ...['bunx', 'wrangler', 'r2', 'object', 'put', `${BUCKET}/lab/${target.name}/${name}`],
      ...['--file', files[asset], '--content-type', TYPES[ASSETS[asset]]],
      ...['--cache-control', 'public, max-age=31536000, immutable', '--remote'],
    ]);
    recording[asset] = name;
  }
  return recording;
}

async function served(origin: string) {
  for (let tries = 0; tries < 100; tries++) {
    if ((await fetch(origin).catch(() => undefined))?.ok) return;
    await sleep(100);
  }
  throw new Error('The server did not start');
}

console.log('Building…');
await run(['bun', 'run', 'build']);
const server = spawn('bunx', ['next', 'start', '-p', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch({ channel: 'chrome' });
let failed = false;
try {
  await served(ORIGIN);
  for (const target of chosen) {
    const started = performance.now();
    const dir = mkdtempSync(join(tmpdir(), `lab-${target.name}-`));
    let outcome: string;
    try {
      const recording = await record(browser, target, dir);
      if (recording) {
        recordings[target.name] = recording;
        writeFileSync(MANIFEST, `${JSON.stringify(recordings, null, 2)}\n`);
      }
      outcome = `${check ? 'runs' : 'recorded'} (${((performance.now() - started) / 1000).toFixed(0)} s)`;
    } catch (error) {
      failed = true;
      outcome = `FAILED: ${(error as Error).message.split('\n')[0]}`;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    console.log(`${target.name.padEnd(16)} ${outcome}`);
  }
} finally {
  await browser.close();
  server.kill();
}

if (failed) process.exit(1);
