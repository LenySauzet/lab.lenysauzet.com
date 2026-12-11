import { describe, expect, it } from 'vitest';

import { defineExperiment, toneOf, type ExperimentMeta } from './experiment';

const meta: ExperimentMeta<{ background: string }> = {
  title: 'Test',
  summary: 's',
  description: 'd',
  date: '2026-12-11',
  collection: 'shaders',
  stack: ['three'],
  needs: { gpu: 'webgl2', mobile: true },
  controls: 'panel',
  stage: { tone: 'dark' },
};

describe('defineExperiment', () => {
  it('accepts a well formed meta', () => {
    expect(defineExperiment(meta)).toBe(meta);
  });

  it('refuses an impossible date, an update before the date and an unknown collection', () => {
    expect(() => defineExperiment({ ...meta, date: '2026-02-30' })).toThrow(/YYYY-MM-DD/);
    expect(() => defineExperiment({ ...meta, updated: '2026-12-01' })).toThrow(/before/);
    expect(() => defineExperiment({ ...meta, collection: 'misc' as never })).toThrow(/collection/);
  });
});

describe('toneOf', () => {
  it('reads a fixed tone, leaves the theme to the page, or asks the values', () => {
    expect(toneOf(meta, { background: '#000' })).toBe('dark');
    expect(toneOf({ ...meta, stage: { tone: 'theme' } })).toBe('theme');
    const fromValues = { ...meta, stage: { tone: (v: { background: string }) => (v.background === '#fff' ? 'light' as const : 'dark' as const) } };
    expect(toneOf(fromValues, { background: '#fff' })).toBe('light');
    expect(toneOf(fromValues)).toBe('theme');
  });
});
