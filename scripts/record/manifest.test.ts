import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { beforeEach, describe, expect, it } from 'vitest';

import { contentName, fingerprintOf, retiredIn, staleIn, workspaceOf } from './manifest';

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
  const of = () => fingerprintOf(root, workspaceOf(root, 'experiments/orb'), { fps: 30 });

  it('changes with the experiment, with what it draws with, and with the recording settings', () => {
    const before = of();
    write('packages/specimen/src/scene.ts', 'scene, lit');
    const after = of();
    expect(after).not.toBe(before);
    write('experiments/orb/experiment.ts', 'orb, larger');
    expect(of()).not.toBe(after);
    expect(fingerprintOf(root, ['experiments/orb'], { fps: 60 })).not.toBe(fingerprintOf(root, ['experiments/orb'], { fps: 30 }));
  });

  it('ignores the kit and installed modules', () => {
    const before = of();
    write('packages/kit/src/run.ts', 'kit, faster');
    write('experiments/orb/node_modules/three/index.js', 'three');
    expect(of()).toBe(before);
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

describe('retiredIn', () => {
  const take = (tag: string) => ({
    fingerprint: tag,
    poster: `p-${tag}`,
    thumbnail: `t-${tag}`,
    video: `v-${tag}`,
    preview: `r-${tag}`,
  });

  it('lists the files no kept manifest names any more, and keeps what main and the branch still use', () => {
    const history = [{ orb: take('1') }, { orb: take('2') }, { orb: take('3'), cube: take('1') }];
    expect(
      retiredIn(history, [
        { orb: take('2'), cube: take('1') },
        { orb: take('3'), cube: take('1') },
      ]),
    ).toEqual(['orb/p-1', 'orb/r-1', 'orb/t-1', 'orb/v-1']);
  });
});
