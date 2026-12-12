import { describe, expect, it } from 'vitest';

import { walkDuration, walkOf } from './use-cascade';

describe('walkDuration', () => {
  it('is nothing to walk with one row or none', () => {
    expect(walkDuration(0)).toBe(0);
    expect(walkDuration(1)).toBe(0);
  });

  it('grows a beat per row, up to a ceiling', () => {
    expect(walkDuration(3)).toBeCloseTo(0.075);
    expect(walkDuration(100)).toBeCloseTo(0.22);
  });
});

describe('walkOf', () => {
  it('starts on the first row, walking back from where the last walk stopped', () => {
    expect(walkOf(10, 0, false)).toMatchObject({ from: 0, to: 9 });
    expect(walkOf(10, 4, false)).toMatchObject({ from: 0, to: 3 });
  });

  it('holds the first row a beat on arrival, at a slower pace', () => {
    const arrival = walkOf(10, 0, true);
    expect(arrival.from).toBe(-1);
    expect(arrival.duration / 10).toBeGreaterThan(walkOf(10, 0, false).duration / 9);
  });
});
