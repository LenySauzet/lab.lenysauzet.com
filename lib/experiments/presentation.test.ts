import { describe, expect, it } from 'vitest';

import { described } from './fixture';

import { changedOn, shareTone } from './presentation';

describe('shareTone', () => {
  it('keeps a fixed tone, and reads one that depends on the values from them', () => {
    expect(shareTone(described('paper', { stage: { tone: 'light' } }).meta, {})).toBe('light');
    const byValue = described('orb', { stage: { tone: (values) => (values.bright ? 'light' : 'dark') } }).meta;
    expect(shareTone(byValue, { bright: true })).toBe('light');
  });

  it('draws a stage that follows the site theme in the dark, the site default', () => {
    expect(shareTone(described('orb', { stage: { tone: 'theme' } }).meta, {})).toBe('dark');
  });
});

describe('changedOn', () => {
  it('is the last change when there is one, and the release otherwise', () => {
    expect(changedOn(described('orb'))).toBe('2026-10-14');
    expect(changedOn(described('orb', { updated: '2026-11-02' }))).toBe('2026-11-02');
  });
});
