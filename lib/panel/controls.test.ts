import { button, color, select, slider, toggle, vector2 } from '@lab/kit';
import { describe, expect, it } from 'vitest';

import { defaultOf, formatValue, fractionOf, labelOf, nudge, scrub, typeOf } from './controls';

const track = { min: 0, max: 2, step: 0.05 };

describe('labelOf', () => {
  it('prefers the declared label', () => {
    expect(labelOf('glow', { label: 'Bloom' })).toBe('Bloom');
  });

  it('turns a camel-cased key into a sentence', () => {
    expect(labelOf('glow', {})).toBe('Glow');
    expect(labelOf('lightFlow', {})).toBe('Light flow');
  });
});

describe('fractionOf', () => {
  it('places a value along its range', () => {
    expect(fractionOf(0.5, track)).toBe(0.25);
    expect(fractionOf(0, { min: 0, max: 0 })).toBe(0);
  });
});

describe('scrub', () => {
  it('moves by the share of the row the pointer crossed', () => {
    expect(scrub(1, 50, 200, track)).toBe(1.5);
    expect(scrub(1, -100, 200, track)).toBe(0);
  });

  it('holds still on a row with no width', () => {
    expect(scrub(1, 50, 0, track)).toBe(1);
  });
});

describe('nudge', () => {
  it('moves by a step, or ten with the large stride', () => {
    expect(nudge(1, track, 1, false)).toBeCloseTo(1.05);
    expect(nudge(1, track, -1, true)).toBeCloseTo(0.5);
  });

  it('falls back to a hundredth of the range without a step', () => {
    expect(nudge(0, { min: 0, max: 10 }, 1, false)).toBeCloseTo(0.1);
  });
});

describe('formatValue', () => {
  it('writes each kind the way a row shows it', () => {
    expect(formatValue(slider({ min: 0, max: 360, step: 1, default: 0, unit: '°' }), 7)).toBe('7°');
    expect(formatValue(slider({ min: 0, max: 1, step: 0.01, default: 0 }), 0.5)).toBe('0.50');
    expect(formatValue(vector2({ min: 0, max: 1, step: 0.1, default: [0, 0] }), [0.2, 1])).toBe('0.2, 1.0');
    expect(formatValue(color({ default: '#000000' }), '#c8661c')).toBe('#C8661C');
    expect(formatValue(toggle({ default: true }), false)).toBe('Off');
    expect(formatValue(select({ options: ['a', 'b'], default: 'a' }), 'b')).toBe('b');
  });
});

describe('typeOf', () => {
  it('names what each control takes', () => {
    expect(typeOf(slider({ min: 0, max: 2, default: 1 }))).toBe('number, 0 to 2');
    expect(typeOf(vector2({ min: -1, max: 1, default: [0, 0] }))).toBe('[number, number], -1 to 1');
    expect(typeOf(color({ default: '#ffffff' }))).toBe('color');
    expect(typeOf(toggle({ default: true }))).toBe('boolean');
    expect(typeOf(select({ options: ['a', 'b'], default: 'a' }))).toBe("'a' | 'b'");
    expect(typeOf(button())).toBe('action');
  });
});

describe('defaultOf', () => {
  it('formats the default as the panel shows it, and an action has none', () => {
    expect(defaultOf(slider({ min: 0, max: 2, step: 0.05, default: 1 }))).toBe('1.00');
    expect(defaultOf(toggle({ default: true }))).toBe('On');
    expect(defaultOf(button())).toBeUndefined();
  });
});
