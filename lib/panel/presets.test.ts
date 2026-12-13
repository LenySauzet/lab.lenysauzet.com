import { color, defineParams, slider } from '@lab/kit';
import { describe, expect, it } from 'vitest';

import { DEFAULT_PRESET, nextName, parseSaved, presetOf, sameValues } from './presets';

const params = defineParams(
  {
    glow: slider({ min: 0, max: 2, step: 0.5, default: 1 }),
    tint: color({ default: '#ffffff' }),
  },
  { presets: { Bright: { glow: 2 } } },
);

describe('parseSaved', () => {
  it('reads nothing from nothing or from broken text', () => {
    expect(parseSaved(params, null)).toEqual([]);
    expect(parseSaved(params, '{oops')).toEqual([]);
    expect(parseSaved(params, '{"Warm":{}}')).toEqual([]);
  });

  it('keeps the order and valid values, snapped, and fills the rest from the defaults', () => {
    const text = JSON.stringify([
      { id: 'b', name: 'Warm', values: { glow: 1.4, tint: 'red', gone: 3 } },
      { id: 'a', name: 'Cold', values: { glow: 0 } },
      { name: 'Nameless', values: {} },
    ]);
    expect(parseSaved(params, text)).toEqual([
      { id: 'b', name: 'Warm', values: { glow: 1.5, tint: '#ffffff' } },
      { id: 'a', name: 'Cold', values: { glow: 0, tint: '#ffffff' } },
    ]);
  });
});

describe('nextName', () => {
  it('takes the first free look', () => {
    expect(nextName([])).toBe('Look 1');
    expect(nextName(['Look 1', 'Look 3'])).toBe('Look 2');
  });
});

describe('presetOf', () => {
  it('names the defaults, a matching preset, or nothing', () => {
    expect(presetOf(params, { glow: 1, tint: '#ffffff' })).toBe(DEFAULT_PRESET);
    expect(presetOf(params, { glow: 2, tint: '#ffffff' })).toBe('Bright');
    expect(presetOf(params, { glow: 0.5, tint: '#ffffff' })).toBeUndefined();
  });
});

describe('sameValues', () => {
  it('compares every value of the first set', () => {
    expect(sameValues({ glow: 1 }, { glow: 1, tint: '#ffffff' })).toBe(true);
    expect(sameValues({ glow: 1 }, { glow: 1.5 })).toBe(false);
  });
});
