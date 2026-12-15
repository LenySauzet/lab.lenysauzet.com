import type { Browser } from 'playwright';

import { FADE_FRAMES, LAP_LIMIT_FRAMES, LOOP_FRAMES, pointerAt, RECORDING, SCENE_ONLY } from './plan';

const READY = 30_000;

function stepAnimations(ms: number) {
  for (const animation of document.getAnimations() as (Animation & { held?: boolean })[]) {
    if (animation.playState === 'finished') continue;
    if (!animation.held) {
      animation.held = true;
      animation.pause();
      continue;
    }
    const end = Number(animation.effect?.getComputedTiming().endTime ?? 0);
    // Motion starts its animations against the unfaked clock, so their time can read negative.
    const next = Math.max(0, Number(animation.currentTime ?? 0)) + ms;
    if (next >= end) animation.finish();
    else animation.currentTime = next;
  }
}
const LIMIT = 180_000;

const lapShown = () => document.querySelector<HTMLElement>('[data-lap]')?.dataset.lap;

function backgroundShown() {
  const tone = document.querySelector('[data-tone]') ?? document.body;
  const paint = document.createElement('canvas').getContext('2d')!;
  paint.fillStyle = getComputedStyle(tone).getPropertyValue('--background');
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
  return `0x${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export interface Captured {
  loop: number;
  background: string;
  layout: boolean;
}

export interface Shot {
  path: string;
  alone?: boolean;
  demo?: boolean;
}

export async function capture(
  browser: Browser,
  url: string,
  shot: Shot,
  frames: number | 'lap',
  onFrame: (png: Buffer, index: number) => Promise<unknown> | void,
): Promise<Captured> {
  const deadline = performance.now() + LIMIT;
  const context = await browser.newContext({
    viewport: RECORDING.viewport,
    deviceScaleFactor: RECORDING.scale,
    colorScheme: 'dark',
    reducedMotion: 'no-preference',
  });
  const errors: string[] = [];
  try {
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.clock.install();
    await page.goto(`${url}${shot.path}`);
    if (shot.alone) await page.addStyleTag({ content: SCENE_ONLY });
    await page.waitForSelector('[data-fallback], [data-surface][data-ready]', { timeout: READY });
    if (await page.locator('[data-fallback]').count()) throw new Error('the stage fell back');
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    const start = pointerAt(-FADE_FRAMES);
    if (!shot.demo) await page.mouse.move(start.x, start.y);
    await page.clock.runFor(RECORDING.warmup * 1000);

    const cdp = await context.newCDPSession(page);
    const step = 1000 / RECORDING.fps;
    const clip = { x: 0, y: 0, ...RECORDING.viewport, scale: RECORDING.scale };
    const advance = async () => {
      if (performance.now() > deadline) throw new Error('it took too long');
      await page.clock.runFor(step);
      await page.evaluate(stepAnimations, step);
    };

    const laps = frames === 'lap';
    if (laps) {
      const first = await page.evaluate(lapShown);
      for (let waited = 0; (await page.evaluate(lapShown)) === first; waited++) {
        if (waited > LAP_LIMIT_FRAMES) throw new Error('the demo never finished a lap');
        await advance();
      }
    }
    const lap = await page.evaluate(lapShown);
    let loop = laps ? undefined : LOOP_FRAMES;
    const total = () => (loop === undefined ? LAP_LIMIT_FRAMES : laps ? loop + FADE_FRAMES : frames);
    for (let index = 0; index < total(); index++) {
      if (!shot.demo) {
        const { x, y } = pointerAt(index - FADE_FRAMES);
        await page.mouse.move(x, y);
      }
      if (index || !laps) await advance();
      if (loop === undefined && (await page.evaluate(lapShown)) !== lap) loop = index;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, optimizeForSpeed: true });
      await onFrame(Buffer.from(data, 'base64'), index);
    }
    if (errors.length) throw new Error(errors.join('\n'));
    return {
      loop: loop ?? LAP_LIMIT_FRAMES - FADE_FRAMES,
      background: await page.evaluate(backgroundShown),
      layout: (await page.locator('[data-surface="dom"]').count()) > 0,
    };
  } finally {
    await context.close();
  }
}
