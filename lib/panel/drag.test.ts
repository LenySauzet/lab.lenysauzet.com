import { describe, expect, it } from 'vitest';

import { clamp, resist } from './drag';

describe('resist', () => {
  it('follows exactly inside the range', () => {
    expect(resist(30, -100, 100)).toBe(30);
  });

  it('gives less and less past either edge, never as far as the pointer', () => {
    const near = resist(140, -100, 100) - 100;
    const far = resist(400, -100, 100) - 100;
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(40);
    expect(far).toBeGreaterThan(near);
    expect(far).toBeLessThan(80);
    expect(resist(-140, -100, 100)).toBeCloseTo(-100 - near);
  });
});

describe('clamp', () => {
  it('brings an offset back inside the range', () => {
    expect(clamp(140, -100, 100)).toBe(100);
    expect(clamp(-140, -100, 100)).toBe(-100);
    expect(clamp(5, -100, 100)).toBe(5);
  });
});
