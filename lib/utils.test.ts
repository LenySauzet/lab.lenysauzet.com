import { describe, expect, it } from 'vitest';

import { clamp } from './utils';

describe('clamp', () => {
  it('brings an offset back inside the range', () => {
    expect(clamp(140, -100, 100)).toBe(100);
    expect(clamp(-140, -100, 100)).toBe(-100);
    expect(clamp(5, -100, 100)).toBe(5);
  });
});
