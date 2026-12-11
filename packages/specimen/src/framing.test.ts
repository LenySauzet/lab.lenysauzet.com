import { describe, expect, it } from 'vitest';

import { approach, FIT_RADIUS, fitScale, pointerAt } from './framing';

describe('fitScale', () => {
  it('brings any bounding radius to the same size on screen', () => {
    expect(fitScale(2) * 2).toBeCloseTo(FIT_RADIUS);
    expect(fitScale(0.5) * 0.5).toBeCloseTo(FIT_RADIUS);
  });

  it('leaves an empty shape alone', () => {
    expect(fitScale(0)).toBe(1);
  });
});

describe('approach', () => {
  it('moves the same distance whatever the frame rate', () => {
    let fast = 0;
    for (let frame = 0; frame < 4; frame += 1) fast = approach(fast, 1, 3, 0.25 / 4);
    expect(fast).toBeCloseTo(approach(0, 1, 3, 0.25));
  });

  it('holds still without time', () => {
    expect(approach(0.3, 1, 3, 0)).toBeCloseTo(0.3);
  });
});

describe('pointerAt', () => {
  it('maps the viewport to -1..1 from the top left', () => {
    expect(pointerAt(0, 0, 200, 100)).toEqual({ x: -1, y: -1 });
    expect(pointerAt(100, 50, 200, 100)).toEqual({ x: 0, y: 0 });
    expect(pointerAt(200, 100, 200, 100)).toEqual({ x: 1, y: 1 });
  });

  it('stays centred on an empty viewport', () => {
    expect(pointerAt(10, 10, 0, 0)).toEqual({ x: 0, y: 0 });
  });
});
