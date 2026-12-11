import { describe, expect, it } from 'vitest';

import { rowTicks, SPACING, tickCount, tickTop } from './rail';

describe('tickCount', () => {
  it('fits one tick per spacing', () => {
    expect(tickCount(SPACING * 10 + 3)).toBe(10);
    expect(tickCount(0)).toBe(0);
  });
});

describe('rowTicks', () => {
  it('centres the rows, a tick between each', () => {
    expect(rowTicks(11, 3)).toEqual([3, 5, 7]);
  });

  it('packs the rows tick by tick once they no longer fit spaced', () => {
    expect(rowTicks(5, 4)).toEqual([0, 1, 2, 3]);
  });

  it('has nothing to place without rows', () => {
    expect(rowTicks(10, 0)).toEqual([]);
  });
});

describe('tickTop', () => {
  it('centres the ticks in the field', () => {
    expect(tickTop(0, 3, 100)).toBe(50 - SPACING);
    expect(tickTop(2, 3, 100)).toBe(50 + SPACING);
  });
});
