import { describe, expect, it } from 'vitest';

import { fixture } from './fixture';
import { decode, encode } from './url';

describe('encode', () => {
  it('writes nothing for the defaults', () => {
    expect(encode(fixture, fixture.defaults).toString()).toBe('');
  });

  it('writes only what differs, in a readable form', () => {
    const values = { ...fixture.defaults, speed: 1.2, ink: '#00ff88', trails: false, wind: [-0.5, 1] as const };
    expect(encode(fixture, values).toString()).toBe('speed=1.2&ink=00ff88&trails=0&wind=-0.5%2C1');
  });

  it('names a preset and writes only what differs from it', () => {
    expect(encode(fixture, fixture.presets.Spire, 'Spire').toString()).toBe('preset=Spire');
    expect(encode(fixture, { ...fixture.presets.Spire, count: 10 }, 'Spire').toString()).toBe('preset=Spire&count=10');
  });
});

describe('decode', () => {
  it('reads back what encode wrote', () => {
    const values = { ...fixture.presets.Spire, count: 10, veil: '#7c5cff33', wind: [0.5, -0.3] as const };
    expect(decode(fixture, encode(fixture, values, 'Spire'))).toEqual({ values, preset: 'Spire' });
  });

  it('clamps a value out of range and ignores one it cannot read', () => {
    const { values } = decode(fixture, new URLSearchParams('count=999&shape=cube&ink=zz&trails=yes&speed='));
    expect(values).toEqual({ ...fixture.defaults, count: 100 });
  });

  it('ignores an unknown preset and keys no control declares', () => {
    expect(decode(fixture, new URLSearchParams('preset=toString&burst=1&other=2'))).toEqual({
      values: fixture.defaults,
      preset: undefined,
    });
  });
});
