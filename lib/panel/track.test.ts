import { describe, expect, it } from 'vitest';

import { collides, dotsOf, giveOf, gripAt, leanOf, stepsOf } from './track';

describe('gripAt', () => {
  it('sits just inside the fill and never leaves the row', () => {
    expect(gripAt(0.5, 200)).toBe(94);
    expect(gripAt(0, 200)).toBe(5);
    expect(gripAt(1, 200)).toBe(194);
  });
});

describe('collides', () => {
  it('keeps a clearance around a span', () => {
    expect(collides(50, [20, 60])).toBe(true);
    expect(collides(64, [20, 60])).toBe(true);
    expect(collides(70, [20, 60])).toBe(false);
    expect(collides(10, [20, 60])).toBe(false);
  });
});

describe('giveOf', () => {
  it('gives nothing inside the track', () => {
    expect(giveOf(0.4, 200)).toBe(0);
  });

  it('stretches past either end, signed, and never beyond its cap', () => {
    expect(giveOf(1.5, 200)).toBeGreaterThan(0);
    expect(giveOf(-0.5, 200)).toBeLessThan(0);
    expect(giveOf(100, 200)).toBeLessThan(6);
    expect(giveOf(1.2, 200)).toBeLessThan(giveOf(1.6, 200));
  });
});

describe('leanOf', () => {
  it('leans toward the pointer by at most a fifth of a step', () => {
    expect(leanOf(0.5, 0.5, 0.25)).toBe(0.5);
    expect(leanOf(0.6, 0.5, 0.25)).toBeGreaterThan(0.5);
    expect(leanOf(0.9, 0.5, 0.25)).toBeLessThanOrEqual(0.55);
    expect(leanOf(0.1, 0.5, 0.25)).toBeGreaterThanOrEqual(0.45);
  });

  it('stays put without steps', () => {
    expect(leanOf(0.9, 0.5, 0)).toBe(0.5);
  });
});

describe('stepsOf', () => {
  it('counts the detents of a short stepped range only', () => {
    expect(stepsOf(1, 5, 1)).toBe(4);
    expect(stepsOf(0, 2, 0.05)).toBe(0);
    expect(stepsOf(0, 1, undefined)).toBe(0);
    expect(stepsOf(0, 1, 1)).toBe(0);
  });
});

describe('dotsOf', () => {
  it('drops the detents under the label or the value', () => {
    expect(dotsOf(4, 200, [])).toEqual([0.25, 0.5, 0.75]);
    expect(dotsOf(4, 200, [[40, 60]])).toEqual([0.5, 0.75]);
  });
});
