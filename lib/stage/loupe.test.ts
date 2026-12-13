import { describe, expect, it } from 'vitest';

import { cardAt, pixelAt } from './loupe';

describe('pixelAt', () => {
  const box = { left: 100, top: 50, width: 400, height: 200 };
  const canvas = { width: 800, height: 400 };

  it('finds the device pixel under the pointer', () => {
    expect(pixelAt({ x: 100, y: 50 }, box, canvas)).toEqual({ x: 0, y: 0 });
    expect(pixelAt({ x: 300.6, y: 150.2 }, box, canvas)).toEqual({ x: 401, y: 200 });
    expect(pixelAt({ x: 499.9, y: 249.9 }, box, canvas)).toEqual({ x: 799, y: 399 });
  });

  it('finds nothing outside the scene', () => {
    expect(pixelAt({ x: 99, y: 100 }, box, canvas)).toBeUndefined();
    expect(pixelAt({ x: 500, y: 100 }, box, canvas)).toBeUndefined();
    expect(pixelAt({ x: 200, y: 250 }, box, canvas)).toBeUndefined();
  });
});

describe('cardAt', () => {
  const card = { width: 200, height: 80 };
  const view = { width: 1000, height: 600 };

  it('sits below and right of the pointer', () => {
    expect(cardAt({ x: 100, y: 100 }, card, view)).toEqual({ x: 118, y: 118 });
  });

  it('flips to the other side near an edge and never leaves the screen', () => {
    expect(cardAt({ x: 900, y: 560 }, card, view)).toEqual({ x: 682, y: 462 });
    expect(cardAt({ x: 150, y: 40 }, { width: 200, height: 590 }, view)).toEqual({ x: 168, y: 8 });
  });
});
