import { describe, expect, it } from 'vitest';

import { fixture } from './fixture';
import { color, defineParams, matchPreset, normalize, select, slider, vector2 } from './params';

describe('defineParams', () => {
  it('flattens groups, leaves buttons out of the values and normalises defaults', () => {
    expect(fixture.defaults).toEqual({
      count: 50,
      speed: 0.6,
      ink: '#f4a261',
      veil: '#00000080',
      shape: 'sphere',
      trails: true,
      wind: [0.2, 0],
      glow: 0.3,
    });
    expect([...fixture.controls.keys()]).toContain('burst');
  });

  it('resolves a preset over the defaults', () => {
    expect(fixture.presets.Spire).toEqual({ ...fixture.defaults, shape: 'torus', glow: 0.8 });
  });

  it('refuses a key declared twice, across groups', () => {
    expect(() =>
      defineParams({
        a: slider({ min: 0, max: 1, default: 0 }),
        g: { kind: 'group', params: { a: slider({ min: 0, max: 1, default: 0 }) } },
      }),
    ).toThrow(/declared twice/);
  });

  it('refuses a default outside its options and a preset naming an unknown param', () => {
    expect(() => defineParams({ s: select({ options: ['a'], default: 'b' as 'a' }) })).toThrow(/does not list/);
    expect(() => defineParams({ c: color({ default: 'red' }) })).toThrow(/invalid value/);
    expect(() => defineParams({ c: color({ default: '#7c5cff80' }) })).toThrow(/invalid value/);
    expect(() => defineParams({ x: slider({ min: 0, max: 1, default: 0 }) }, { presets: { P: { y: 1 } as never } })).toThrow(
      /unknown param "y"/,
    );
  });
});

describe('normalize', () => {
  const s = slider({ min: 0, max: 1, step: 0.25, default: 0 });

  it('clamps and snaps a slider to its step', () => {
    expect(normalize(s, 2)).toBe(1);
    expect(normalize(s, -1)).toBe(0);
    expect(normalize(s, 0.3)).toBe(0.25);
    expect(normalize(s, Number.NaN)).toBeUndefined();
  });

  it('snaps without floating point residue', () => {
    expect(normalize(slider({ min: 0, max: 1, step: 0.1, default: 0 }), 0.3)).toBe(0.3);
  });

  it('takes an opacity on a colour only when it has one, made opaque when missing', () => {
    expect(normalize(color({ default: '#000000' }), '#7C5CFF')).toBe('#7c5cff');
    expect(normalize(color({ default: '#000000' }), '#7c5cff80')).toBeUndefined();
    expect(normalize(color({ default: '#00000000', alpha: true }), '#7C5CFF80')).toBe('#7c5cff80');
    expect(normalize(color({ default: '#00000000', alpha: true }), '#7c5cff')).toBe('#7c5cffff');
  });

  it('clamps each component of a vector', () => {
    expect(normalize(vector2({ min: -1, max: 1, default: [0, 0] }), [3, -3])).toEqual([1, -1]);
    expect(normalize(vector2({ min: -1, max: 1, default: [0, 0] }), [1])).toBeUndefined();
  });
});

describe('matchPreset', () => {
  it('names the preset the values equal, and none once one value moves', () => {
    expect(matchPreset(fixture, fixture.presets.Spire)).toBe('Spire');
    expect(matchPreset(fixture, { ...fixture.presets.Spire, glow: 0.7 })).toBeUndefined();
  });
});
