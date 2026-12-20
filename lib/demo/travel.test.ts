import { describe, expect, it } from 'vitest';

import { along, travelTime } from './travel';

describe('travelTime', () => {
  it('takes longer for a longer trip, but never drags nor snaps', () => {
    const near = travelTime({ x: 0, y: 0 }, { x: 40, y: 0 });
    const far = travelTime({ x: 0, y: 0 }, { x: 800, y: 0 });
    expect(far).toBeGreaterThan(near);
    expect(travelTime({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe(260);
    expect(travelTime({ x: 0, y: 0 }, { x: 1e6, y: 0 })).toBe(1100);
  });
});

describe('along', () => {
  const from = { x: 0, y: 0 };
  const to = { x: 400, y: 0 };

  it('leaves from the start and lands on the target exactly', () => {
    expect(along(from, to, 0)).toEqual(from);
    expect(along(from, to, 1)).toEqual({ x: 400, y: 0 });
  });

  it('bows away from the straight line on the way, as a wrist does', () => {
    expect(Math.abs(along(from, to, 0.5).y)).toBeGreaterThan(20);
  });

  it('eases in and out', () => {
    expect(along(from, to, 0.1).x).toBeLessThan(40);
    expect(along(from, to, 0.9).x).toBeGreaterThan(360);
  });
});
