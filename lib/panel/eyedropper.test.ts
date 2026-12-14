import { afterEach, describe, expect, it, vi } from 'vitest';

import { canPickFromScreen, pickFromScreen } from './eyedropper';

const dropper = (open: () => Promise<{ sRGBHex: string }>) =>
  vi.fn(function EyeDropper() {
    return { open };
  });

describe('pickFromScreen', () => {
  afterEach(() => delete window.EyeDropper);

  it('is offered only where the browser has a dropper', () => {
    expect(canPickFromScreen()).toBe(false);
    window.EyeDropper = dropper(() => Promise.resolve({ sRGBHex: '#000000' }));
    expect(canPickFromScreen()).toBe(true);
  });

  it('answers the colour picked, and nothing when the pick is cancelled or impossible', async () => {
    expect(await pickFromScreen()).toBeUndefined();
    window.EyeDropper = dropper(() => Promise.resolve({ sRGBHex: '#4f7cff' }));
    expect(await pickFromScreen()).toBe('#4f7cff');
    window.EyeDropper = dropper(() => Promise.reject(new DOMException('The user canceled', 'AbortError')));
    expect(await pickFromScreen()).toBeUndefined();
  });
});
