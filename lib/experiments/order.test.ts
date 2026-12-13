import type { ExperimentMeta } from '@lab/kit';
import { describe, expect, it } from 'vitest';

import { byCollection, byRecent, collectionsIn, isNew, neighbours, published } from './order';
import type { Entry } from './types';

const entry = (slug: string, meta: Partial<ExperimentMeta>): Entry => ({
  slug,
  params: async () => ({}) as never,
  load: async () => ({ mount: () => ({}), params: {} as never }),
  meta: {
    title: slug,
    summary: '',
    description: '',
    date: '2026-01-01',
    collection: 'shaders',
    stack: [],
    needs: { gpu: 'none', mobile: true },
    controls: 'none',
    stage: { tone: 'dark' },
    ...meta,
  },
});

const nebula = entry('nebula', { date: '2026-03-01', collection: 'particles' });
const boids = entry('boids', { date: '2026-02-01', collection: 'simulation' });
const halftone = entry('halftone', { date: '2026-03-01' });
const draft = entry('draft', { date: '2026-04-01', draft: true });

describe('published', () => {
  it('leaves drafts out unless asked for them', () => {
    expect(published([nebula, draft], false)).toEqual([nebula]);
    expect(published([nebula, draft], true)).toEqual([nebula, draft]);
  });
});

describe('byRecent', () => {
  it('puts the newest first and breaks a tie by title', () => {
    expect(byRecent([boids, nebula, halftone]).map((e) => e.slug)).toEqual(['halftone', 'nebula', 'boids']);
  });
});

describe('byCollection', () => {
  it('groups in the order the Lab lists collections and skips empty ones', () => {
    expect(byCollection([boids, nebula, halftone]).map((g) => g.collection)).toEqual(['shaders', 'particles', 'simulation']);
  });
});

describe('collectionsIn', () => {
  it('counts the distinct collections', () => {
    expect(collectionsIn([nebula, halftone, entry('x', { collection: 'shaders' })])).toEqual(['particles', 'shaders']);
  });
});

describe('neighbours', () => {
  it('names the newer and the older experiment around one', () => {
    const { newer, older } = neighbours([boids, nebula, halftone], 'nebula');
    expect([newer?.slug, older?.slug]).toEqual(['halftone', 'boids']);
  });

  it('wraps around at either end', () => {
    expect(neighbours([boids, nebula, halftone], 'halftone').newer?.slug).toBe('boids');
    expect(neighbours([boids, nebula, halftone], 'boids').older?.slug).toBe('halftone');
  });

  it('offers the other one both ways when there are two', () => {
    const { newer, older } = neighbours([boids, nebula], 'nebula');
    expect([newer?.slug, older?.slug]).toEqual(['boids', 'boids']);
  });

  it('has nothing for a lone or an unknown slug', () => {
    expect(neighbours([boids], 'boids')).toEqual({});
    expect(neighbours([boids, nebula], 'missing')).toEqual({});
  });
});

describe('isNew', () => {
  it('holds for thirty days from the date', () => {
    expect(isNew('2026-03-01', '2026-03-30')).toBe(true);
    expect(isNew('2026-03-01', '2026-03-31')).toBe(false);
  });
});
