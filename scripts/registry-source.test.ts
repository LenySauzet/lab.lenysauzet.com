import { describe, expect, it } from 'vitest';

import { isSlug, registrySource } from './registry-source';

describe('isSlug', () => {
  it('takes kebab-case starting with a letter, which every identifier and address can carry', () => {
    expect(isSlug('orb')).toBe(true);
    expect(isSlug('fluid-sim-2')).toBe(true);
    expect(isSlug('3d-grid')).toBe(false);
    expect(isSlug('Orb')).toBe(false);
    expect(isSlug('a--b')).toBe(false);
  });
});

describe('registrySource', () => {
  it('names each meta import so that no slug can collide with a keyword', () => {
    const source = registrySource(['new', 'fluid-sim']);
    expect(source).toContain("import meta_new from '@lab/new/meta';");
    expect(source).toContain("import meta_fluid_sim from '@lab/fluid-sim/meta';");
  });

  it('reads the params alone, so the server can describe the controls without loading the scene', () => {
    expect(registrySource(['orb'])).toContain("params: async () => (await import('@lab/orb/params')).params,");
  });

  it('fetches the experiment and its params together', () => {
    expect(registrySource(['orb'])).toContain("Promise.all([import('@lab/orb/experiment'), import('@lab/orb/params')])");
  });
});
