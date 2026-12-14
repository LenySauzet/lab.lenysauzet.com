import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser } from 'playwright';

import { capture, type Shot } from './capture';
import { ASSET_NAMES, ASSETS, type Asset } from './manifest';
import { encodeArgs, FADE_FRAMES, FRAMES, isBlank, stillArgs } from './plan';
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
  const encoder = spawn('ffmpeg', encodeArgs(files), { cwd: dir });
  const encoded = finished(encoder);
  encoder.stdin.on('error', () => undefined);
  try {
    await capture(browser, url, shot, FRAMES, async (png, index) => {
      if (index === FADE_FRAMES) writeFileSync(still, png);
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
  await run(dir, 'ffmpeg', ...stillArgs(still, files));
  return files;
}
