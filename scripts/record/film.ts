import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser } from 'playwright';

import { capture, type Captured, type Shot } from './capture';
import { ASSET_NAMES, ASSETS, type Asset } from './manifest';
import {
  CROSSFADE,
  encodeArgs,
  FADE_FRAMES,
  FRAMES,
  isBlank,
  masterArgs,
  readSimilarity,
  seamFor,
  similarityArgs,
  stillArgs,
} from './plan';
import { finished, run } from './shell';

async function luma(dir: string, png: string) {
  const stats = await run(dir, 'ffmpeg', '-i', png, '-vf', 'signalstats,metadata=print:file=-', '-f', 'null', '-');
  const read = (key: string) => Number(stats.match(new RegExp(`signalstats\\.${key}=(\\d+)`))?.[1]);
  return { darkest: read('YMIN'), brightest: read('YMAX') };
}

async function lit(dir: string, still: string) {
  const { darkest, brightest } = await luma(dir, still);
  if (isBlank(darkest, brightest)) throw new Error('the frame is blank');
}

export async function check(browser: Browser, url: string, shot: Shot, dir: string) {
  const still = join(dir, 'still.png');
  await capture(browser, url, shot, 1, (png) => writeFileSync(still, png));
  await lit(dir, still);
}

export async function film(browser: Browser, url: string, shot: Shot, dir: string) {
  const files = Object.fromEntries(ASSET_NAMES.map((asset) => [asset, join(dir, `${asset}.${ASSETS[asset]}`)])) as Record<
    Asset,
    string
  >;
  const still = join(dir, 'still.png');
  const first = join(dir, 'first.png');
  const seam = join(dir, 'seam.png');
  const master = join(dir, 'master.mkv');
  const encoder = spawn('ffmpeg', masterArgs(master), { cwd: dir });
  const encoded = finished(encoder);
  encoder.stdin.on('error', () => undefined);
  const recent: Buffer[] = [];
  let captured: Captured;
  try {
    captured = await capture(browser, url, shot, shot.demo ? 'lap' : FRAMES, async (png, index) => {
      if (index === 0) writeFileSync(first, png);
      if (index === FADE_FRAMES) writeFileSync(still, png);
      recent.push(png);
      if (recent.length > FADE_FRAMES) recent.shift();
      if (!encoder.stdin.write(png)) await once(encoder.stdin, 'drain');
    });
    encoder.stdin.end();
    await encoded;
  } catch (error) {
    encoder.stdin.destroy();
    encoder.kill('SIGKILL');
    await encoded.catch(() => undefined);
    throw error;
  }
  await lit(dir, still);
  const { loop, background, layout } = captured;
  writeFileSync(seam, recent[0]);
  const joined = layout
    ? seamFor(readSimilarity(await run(dir, 'ffmpeg', ...similarityArgs(first, seam))), background)
    : CROSSFADE;
  await run(dir, 'ffmpeg', ...encodeArgs(master, files, loop, joined));
  await run(dir, 'ffmpeg', ...stillArgs(still, files));
  return files;
}
