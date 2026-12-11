import { describe, expect, it } from 'vitest';

import { fadeAt } from './edges';

describe('fadeAt', () => {
  it('follows the list mask from its clear top to its faded foot', () => {
    expect(fadeAt(40, 1000)).toBe(0);
    expect(fadeAt(124, 1000)).toBeCloseTo(0.5);
    expect(fadeAt(500, 1000)).toBe(1);
    expect(fadeAt(930, 1000)).toBeCloseTo(0.5);
    expect(fadeAt(1000, 1000)).toBe(0);
  });
});
