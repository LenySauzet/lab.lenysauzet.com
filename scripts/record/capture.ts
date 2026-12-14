import type { Browser } from 'playwright';

import { FADE_FRAMES, pointerAt, RECORDING, SCENE_ONLY } from './plan';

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
    const next = Number(animation.currentTime ?? 0) + ms;
    if (next >= end) animation.finish();
    else animation.currentTime = next;
  }
}
const LIMIT = 180_000;

export interface Shot {
  path: string;
  alone?: boolean;
  demo?: boolean;
}

export async function capture(
  browser: Browser,
  url: string,
  shot: Shot,
  frames: number,
  onFrame: (png: Buffer, index: number) => Promise<unknown> | void,
) {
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
    for (let index = 0; index < frames; index++) {
      if (performance.now() > deadline) throw new Error('it took too long');
      if (!shot.demo) {
        const { x, y } = pointerAt(index - FADE_FRAMES);
        await page.mouse.move(x, y);
      }
      await page.clock.runFor(step);
      await page.evaluate(stepAnimations, step);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, optimizeForSpeed: true });
      await onFrame(Buffer.from(data, 'base64'), index);
    }
  } finally {
    await context.close();
  }
  if (errors.length) throw new Error(errors.join('\n'));
}
