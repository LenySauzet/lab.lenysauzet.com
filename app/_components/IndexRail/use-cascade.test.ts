import { describe, expect, it } from 'vitest';

import { walkDuration } from './use-cascade';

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
