import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { beforeEach, describe, expect, it } from 'vitest';

import { contentName, fingerprintOf, staleIn, sweep, workspaceOf } from './manifest';

let root: string;

const write = (path: string, content: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};

const manifest = (dependencies: Record<string, string>) => JSON.stringify({ dependencies });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'lab-manifest-'));
  write('experiments/orb/package.json', manifest({ '@lab/kit': 'workspace:*', '@lab/specimen': 'workspace:*', three: '1' }));
  write('experiments/orb/experiment.ts', 'orb');
  write('packages/specimen/package.json', manifest({ '@lab/kit': 'workspace:*' }));
  write('packages/specimen/src/scene.ts', 'scene');
  write('packages/kit/src/run.ts', 'kit');
});

describe('workspaceOf', () => {
  it('follows the packages an experiment draws with, and leaves the kit out', () => {
    expect(workspaceOf(root, 'experiments/orb')).toEqual(['experiments/orb', 'packages/specimen']);
  });
});

describe('fingerprintOf', () => {
  const files = ['experiments/orb/experiment.ts', 'experiments/orb/package.json', 'packages/specimen/src/scene.ts'];
  const of = (settings = { fps: 30 }) => fingerprintOf(root, files, settings);

  it('changes with any file it is given, and with the recording settings', () => {
    const before = of();
    write('packages/specimen/src/scene.ts', 'scene, lit');
    const after = of();
    expect(after).not.toBe(before);
    write('experiments/orb/experiment.ts', 'orb, larger');
    expect(of()).not.toBe(after);
    expect(of({ fps: 60 })).not.toBe(of());
  });

  it('does not depend on the order the files are listed in', () => {
    expect(fingerprintOf(root, [...files].reverse(), { fps: 30 })).toBe(of());
  });
});

describe('contentName', () => {
  it('names a file by its content, so a new recording never meets a cached old one', () => {
    const name = contentName('poster', new TextEncoder().encode('a'));
    expect(name).toMatch(/^poster-[0-9a-f]{10}\.jpg$/);
    expect(contentName('poster', new TextEncoder().encode('a'))).toBe(name);
    expect(contentName('poster', new TextEncoder().encode('b'))).not.toBe(name);
    expect(contentName('preview', new TextEncoder().encode('a'))).toMatch(/\.mp4$/);
  });
});

describe('staleIn', () => {
  it('lists what was never recorded or changed since', () => {
    const recorded = { fingerprint: 'f1', poster: 'p', thumbnail: 't', video: 'v', preview: 'r' };
    expect(staleIn({ orb: recorded, cube: { ...recorded, fingerprint: 'f2' } }, { orb: 'f1', cube: 'f3', torus: 'f4' })).toEqual([
      'cube',
      'torus',
    ]);
  });
});

describe('sweep', () => {
  const take = (tag: string) => ({
    fingerprint: tag,
    poster: `p-${tag}`,
    thumbnail: `t-${tag}`,
    video: `v-${tag}`,
    preview: `r-${tag}`,
  });

  it('deletes what nothing kept names, and holds back what main, an open branch or the working copy still shows', () => {
    const retired = ['orb/p-1', 'orb/p-2', 'orb/p-3', 'cube/p-1'];
    expect(sweep(retired, [{ orb: take('2') }, { orb: take('3') }])).toEqual({
      gone: ['orb/p-1', 'cube/p-1'],
      waiting: ['orb/p-2', 'orb/p-3'],
    });
  });
});
