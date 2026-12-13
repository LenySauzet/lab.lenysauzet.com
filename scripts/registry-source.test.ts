import { describe, expect, it } from 'vitest';

import { isSlug, loadersSource, redirectsOf, registrySource } from './registry-source';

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
    expect(registrySource(['orb'])).toContain("params: async () => (await import('@lab/orb/params')).params }");
  });

  it("never reaches an experiment's code, which runs only in the browser", () => {
    expect(registrySource(['orb'])).not.toContain('/experiment');
  });
});

describe('loadersSource', () => {
  it('fetches the experiment and its params together, keyed by slug', () => {
    const source = loadersSource(['orb', 'fluid-sim']);
    expect(source).toContain("'fluid-sim': async () =>");
    expect(source).toContain("Promise.all([import('@lab/orb/experiment'), import('@lab/orb/params')])");
  });
});

describe('redirectsOf', () => {
  it('sends a former name, and every page under it, to the experiment that took it over', () => {
    expect(redirectsOf({ sphere: ['orb', 'ball'], cube: undefined }, [])).toEqual([
      { source: '/orb/:path*', destination: '/sphere/:path*', permanent: true },
      { source: '/ball/:path*', destination: '/sphere/:path*', permanent: true },
    ]);
  });

  it('refuses a former name that is still an experiment, belongs to two, is a route, or is not a slug', () => {
    expect(() => redirectsOf({ sphere: ['cube'], cube: [] }, [])).toThrow('still an experiment');
    expect(() => redirectsOf({ sphere: ['constructor'] }, [])).not.toThrow();
    expect(() => redirectsOf({ sphere: ['orb'], ball: ['orb'] }, [])).toThrow("already sphere's name");
    expect(() => redirectsOf({ sphere: ['Orb'] }, [])).toThrow('not a slug');
    expect(() => redirectsOf({ sphere: ['about'] }, ['about'])).toThrow('a route of the lab');
  });
});
