import { describe, expect, it } from 'vitest';

import { hexOf, hsvFor, hsvOf, nudgeHsv, nudgeHue, parseHex } from './color';

describe('parseHex', () => {
  it('accepts three or six digits, with or without the hash', () => {
    expect(parseHex('#7C5CFF')).toBe('#7c5cff');
    expect(parseHex('abc')).toBe('#aabbcc');
    expect(parseHex(' #FfF ')).toBe('#ffffff');
  });

  it('refuses anything else', () => {
    expect(parseHex('#abcd')).toBeUndefined();
    expect(parseHex('#ggg')).toBeUndefined();
    expect(parseHex('')).toBeUndefined();
  });
});

describe('hsvOf and hexOf', () => {
  it('read the primaries', () => {
    expect(hsvOf('#ff0000')).toEqual({ h: 0, s: 1, v: 1 });
    expect(hsvOf('#00ff00')).toEqual({ h: 120, s: 1, v: 1 });
    expect(hsvOf('#0000ff')).toEqual({ h: 240, s: 1, v: 1 });
    expect(hsvOf('#000000')).toEqual({ h: 0, s: 0, v: 0 });
  });

  it('round-trip every colour', () => {
    for (const hex of ['#7c5cff', '#ff00aa', '#123456', '#808080', '#ffffff', '#010203', '#fedcba']) {
      expect(hexOf(hsvOf(hex))).toBe(hex);
    }
  });

  it('draw a hue past the last sector', () => {
    expect(hexOf({ h: 360, s: 1, v: 1 })).toBe('#ff0000');
  });
});

describe('hsvFor', () => {
  const violet = hsvOf('#7c5cff');

  it('keeps the state when it already draws the colour', () => {
    const drifted = { ...violet, h: violet.h + 0.1 };
    expect(hsvFor('#7C5CFF', drifted)).toBe(drifted);
  });

  it('follows a new colour', () => {
    expect(hsvFor('#ff0000', violet)).toEqual({ h: 0, s: 1, v: 1 });
  });

  it('keeps the hue through a grey and the hue and saturation through black', () => {
    expect(hsvFor('#808080', violet).h).toBe(violet.h);
    expect(hsvFor('#000000', violet)).toEqual({ h: violet.h, s: violet.s, v: 0 });
  });

  it('ignores what is not a colour', () => {
    expect(hsvFor('nope', violet)).toBe(violet);
  });
});

describe('nudgeHsv', () => {
  const mid = { h: 200, s: 0.5, v: 0.5 };

  it('moves saturation across and brightness up and down', () => {
    expect(nudgeHsv(mid, 'ArrowRight', false)?.s).toBeCloseTo(0.51);
    expect(nudgeHsv(mid, 'ArrowDown', true)?.v).toBeCloseTo(0.4);
  });

  it('stops at the edges and ignores other keys', () => {
    expect(nudgeHsv({ ...mid, s: 0.95 }, 'ArrowRight', true)?.s).toBe(1);
    expect(nudgeHsv(mid, 'Enter', false)).toBeUndefined();
  });
});

describe('nudgeHue', () => {
  it('steps, jumps to the ends and stays in range', () => {
    expect(nudgeHue(200, 'ArrowUp', false)).toBe(201);
    expect(nudgeHue(200, 'ArrowLeft', true)).toBe(190);
    expect(nudgeHue(355, 'ArrowRight', true)).toBe(360);
    expect(nudgeHue(200, 'Home', false)).toBe(0);
    expect(nudgeHue(200, 'End', false)).toBe(360);
    expect(nudgeHue(200, 'Tab', false)).toBeUndefined();
  });
});
