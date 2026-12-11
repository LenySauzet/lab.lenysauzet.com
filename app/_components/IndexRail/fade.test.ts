import { describe, expect, it } from 'vitest';

import { fadeRamp } from './fade';

describe('fadeRamp', () => {
  it('holds full strength, then eases to nothing at the far edge', () => {
    const ramp = fadeRamp('to right', 30);
    expect(ramp.startsWith('linear-gradient(to right, black 0%, rgb(0 0 0 / 1) 30.00%')).toBe(true);
    expect(ramp.endsWith('rgb(0 0 0 / 0) 100.00%)')).toBe(true);
  });
});
