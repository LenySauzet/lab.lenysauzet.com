import type { Browser } from 'playwright';

import { FADE_FRAMES, pointerAt, RECORDING } from './plan';

export interface Target {
  name: string;
  path: string;
  alone?: boolean;
}

const READY = 30_000;
const SCENE_ONLY = 'body *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }';

export async function capture(
  browser: Browser,
  origin: string,
  target: Target,
  frames: number,
  onFrame: (png: Buffer, index: number) => Promise<unknown> | void,
) {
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
    await page.goto(`${origin}${target.path}`);
    if (target.alone) await page.addStyleTag({ content: SCENE_ONLY });
    await page.waitForFunction(
      () => document.querySelector('[data-fallback]') || getComputedStyle(document.querySelector('canvas')!).opacity === '1',
      null,
      { timeout: READY },
    );
    if (await page.locator('[data-fallback]').count()) throw new Error('the stage fell back');
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1);
    const start = pointerAt(-FADE_FRAMES);
    await page.mouse.move(start.x, start.y);
    await page.clock.runFor(RECORDING.warmup * 1000);

    const cdp = await context.newCDPSession(page);
    const step = 1000 / RECORDING.fps;
    const clip = { x: 0, y: 0, ...RECORDING.viewport, scale: RECORDING.scale };
    for (let index = 0; index < frames; index++) {
      const { x, y } = pointerAt(index - FADE_FRAMES);
      await page.mouse.move(x, y);
      await page.clock.runFor(step);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, optimizeForSpeed: true });
      await onFrame(Buffer.from(data, 'base64'), index);
    }
  } finally {
    await context.close();
  }
  if (errors.length) throw new Error(errors.join('\n'));
}
