import { describe, expect, it } from 'vitest';

import {
  channelsOf,
  cssOf,
  hexOfBytes,
  readoutLength,
  readoutOf,
  fromChannels,
  hexOf,
  hsvaOf,
  hsvFor,
  nudgeAlong,
  nudgeHsv,
  parseHex,
} from './color';

const violet = hsvaOf('#7c5cff');

describe('parseHex', () => {
  it('accepts three or six digits, with or without the hash', () => {
    expect(parseHex('#7C5CFF')).toBe('#7c5cff');
    expect(parseHex('abc')).toBe('#aabbcc');
    expect(parseHex(' #FfF ')).toBe('#ffffff');
  });

  it('takes an opacity only when the control has one, and gives it one when missing', () => {
    expect(parseHex('#7c5cff80')).toBeUndefined();
    expect(parseHex('#7c5cff80', true)).toBe('#7c5cff80');
    expect(parseHex('#abc8', true)).toBe('#aabbcc88');
    expect(parseHex('#7c5cff', true)).toBe('#7c5cffff');
  });

  it('refuses anything else', () => {
    expect(parseHex('#abcd')).toBeUndefined();
    expect(parseHex('#ggg')).toBeUndefined();
    expect(parseHex('')).toBeUndefined();
  });
});

describe('hsvaOf and hexOf', () => {
  it('read the primaries and the opacity', () => {
    expect(hsvaOf('#ff0000')).toEqual({ h: 0, s: 1, v: 1, a: 1 });
    expect(hsvaOf('#0000ff')).toEqual({ h: 240, s: 1, v: 1, a: 1 });
    expect(hsvaOf('#00ff0080').a).toBeCloseTo(0.502);
  });

  it('round-trip every colour, with and without opacity', () => {
    for (const hex of ['#7c5cff', '#ff00aa', '#123456', '#808080', '#ffffff', '#010203', '#fedcba']) {
      expect(hexOf(hsvaOf(hex))).toBe(hex);
      expect(hexOf(hsvaOf(`${hex}33`), true)).toBe(`${hex}33`);
    }
  });

  it('draw a hue past the last sector', () => {
    expect(hexOf({ h: 360, s: 1, v: 1, a: 1 })).toBe('#ff0000');
  });
});

describe('hsvFor', () => {
  it('keeps the state when it already draws the colour', () => {
    const drifted = { ...violet, h: violet.h + 0.1 };
    expect(hsvFor('#7C5CFF', drifted)).toBe(drifted);
  });

  it('follows a new colour', () => {
    expect(hsvFor('#ff0000', violet)).toEqual({ h: 0, s: 1, v: 1, a: 1 });
  });

  it('keeps the hue through a grey and the hue and saturation through black', () => {
    expect(hsvFor('#808080', violet).h).toBe(violet.h);
    expect(hsvFor('#000000', violet)).toEqual({ ...violet, v: 0 });
  });

  it('follows the opacity of a control that has one', () => {
    expect(hsvFor('#7c5cff00', violet, true).a).toBe(0);
  });

  it('ignores what is not a colour', () => {
    expect(hsvFor('nope', violet)).toBe(violet);
  });
});

describe('channelsOf and fromChannels', () => {
  it('read a colour in each format', () => {
    expect(channelsOf(violet, 'rgb')).toEqual([124, 92, 255]);
    expect(channelsOf(violet, 'hsl')).toEqual([252, 100, 68]);
    expect(channelsOf(hsvaOf('#ff0000'), 'oklch')).toEqual([63, 0.26, 29]);
    expect(channelsOf(hsvaOf('#ff0000'), 'oklch', 10)).toEqual([62.8, 0.258, 29.2]);
    expect(channelsOf(hsvaOf('#ffffff'), 'oklch')).toEqual([100, 0, 0]);
  });

  it('round-trip exactly through RGB and finer OKLCH, and closely through the rounded fields', () => {
    for (const hex of ['#7c5cff', '#ff00aa', '#123456', '#fedcba', '#000000', '#ffffff']) {
      const hsva = hsvaOf(hex);
      expect(hexOf(fromChannels('rgb', channelsOf(hsva, 'rgb'), hsva))).toBe(hex);
      expect(hexOf(fromChannels('oklch', channelsOf(hsva, 'oklch', 10), hsva))).toBe(hex);
      for (const format of ['hsl', 'oklch'] as const) {
        const back = channelsOf(fromChannels(format, channelsOf(hsva, format), hsva), 'rgb');
        channelsOf(hsva, 'rgb').forEach((channel, index) => expect(Math.abs(back[index] - channel)).toBeLessThanOrEqual(4));
      }
    }
  });

  it('clamps what is typed and keeps the opacity', () => {
    const half = { ...violet, a: 0.5 };
    expect(hexOf(fromChannels('rgb', [300, -4, 0], half))).toBe('#ff0000');
    expect(fromChannels('rgb', [300, -4, 0], half).a).toBe(0.5);
  });

  it('brings a colour outside sRGB back inside', () => {
    expect(hexOf(fromChannels('oklch', [70, 0.4, 150], violet))).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('cssOf', () => {
  it('writes the colour in the chosen format', () => {
    expect(cssOf(violet, 'hex')).toBe('#7C5CFF');
    expect(cssOf(violet, 'rgb')).toBe('rgb(124 92 255)');
    expect(cssOf(violet, 'hsl')).toBe('hsl(252 100% 68%)');
    expect(cssOf(violet, 'oklch')).toMatch(/^oklch\([\d.]+% [\d.]+ [\d.]+\)$/);
  });

  it('adds the opacity only when there is some to add', () => {
    const half = { ...violet, a: 0.5 };
    expect(cssOf(half, 'rgb', true)).toBe('rgb(124 92 255 / 50%)');
    expect(cssOf(half, 'hex', true)).toBe('#7C5CFF80');
    expect(cssOf(violet, 'rgb', true)).toBe('rgb(124 92 255)');
    expect(cssOf(half, 'rgb')).toBe('rgb(124 92 255)');
  });
});

describe('hexOfBytes', () => {
  it('reads a pixel as a hex, ignoring its alpha byte', () => {
    expect(hexOfBytes(new Uint8ClampedArray([124, 92, 255, 128]))).toBe('#7c5cff');
    expect(hexOfBytes([0, 0, 0])).toBe('#000000');
  });
});

describe('readoutOf', () => {
  it('reads the colour the way the loupe shows it', () => {
    expect(readoutOf(violet, 'hex')).toBe('#7C5CFF');
    expect(readoutOf(violet, 'rgb')).toBe('RGB 124 92 255');
  });

  it('never reads longer than the room each format keeps', () => {
    for (const format of ['hex', 'rgb', 'hsl', 'oklch'] as const) {
      for (const hex of ['#ffffff', '#000000', '#ff0000', '#0000ff', '#00ff00', '#7c5cff', '#ff00ff', '#00ffff']) {
        expect(readoutOf(hsvaOf(hex), format).length).toBeLessThanOrEqual(readoutLength(format));
      }
    }
    expect([readoutLength('rgb'), readoutLength('oklch')]).toEqual([15, 18]);
  });
});

describe('nudgeHsv', () => {
  const mid = { h: 200, s: 0.5, v: 0.5, a: 1 };

  it('moves saturation across and brightness up and down', () => {
    expect(nudgeHsv(mid, 'ArrowRight', false)?.s).toBeCloseTo(0.51);
    expect(nudgeHsv(mid, 'ArrowDown', true)?.v).toBeCloseTo(0.4);
  });

  it('stops at the edges and ignores other keys', () => {
    expect(nudgeHsv({ ...mid, s: 0.95 }, 'ArrowRight', true)?.s).toBe(1);
    expect(nudgeHsv(mid, 'Enter', false)).toBeUndefined();
  });
});

describe('nudgeAlong', () => {
  const hue = { max: 360, step: 1 };

  it('steps, jumps to the ends and stays in range', () => {
    expect(nudgeAlong(200, 'ArrowUp', false, hue)).toBe(201);
    expect(nudgeAlong(200, 'ArrowLeft', true, hue)).toBe(190);
    expect(nudgeAlong(355, 'ArrowRight', true, hue)).toBe(360);
    expect(nudgeAlong(200, 'Home', false, hue)).toBe(0);
    expect(nudgeAlong(200, 'End', false, hue)).toBe(360);
    expect(nudgeAlong(200, 'Tab', false, hue)).toBeUndefined();
  });

  it('lands on the step without float drift', () => {
    expect(nudgeAlong(0.1, 'ArrowUp', false, { max: 0.4, step: 0.001 })).toBe(0.101);
  });
});
