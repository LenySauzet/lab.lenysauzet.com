import { describe, expect, it } from 'vitest';

import { doomed, retained } from './sweep';

describe('doomed', () => {
  const take = (tag: string) => ({
    fingerprint: tag,
    poster: `p-${tag}`,
    thumbnail: `t-${tag}`,
    video: `v-${tag}`,
    preview: `r-${tag}`,
  });
  const now = new Date('2026-12-20T00:00:00Z');
  const old = new Date('2026-12-01T00:00:00Z');
  const fresh = new Date('2026-12-18T00:00:00Z');

  it('deletes what no kept manifest names, once its grace has passed', () => {
    const objects = [
      { key: 'lab/orb/p-1', uploaded: old },
      { key: 'lab/orb/p-2', uploaded: old },
      { key: 'lab/orb/p-3', uploaded: old },
      { key: 'lab/cube/p-9', uploaded: fresh },
      { key: 'lab/sphere/p-4', uploaded: old },
    ];
    expect(doomed(objects, [{ orb: take('2') }, { orb: take('3') }], now)).toEqual(['lab/orb/p-1', 'lab/sphere/p-4']);
  });

  it('never touches anything outside lab/', () => {
    expect(doomed([{ key: 'Ankhora/demo.mp4', uploaded: old }], [], now)).toEqual([]);
  });
});

describe('retained', () => {
  const now = new Date('2026-12-20T00:00:00Z');
  const release = (sha: string, day: number) => ({ sha, created: new Date(Date.UTC(2026, 11, day)) });

  it('keeps every production release of the last thirty days, newest first', () => {
    const releases = [
      release('a', 1),
      release('b', 19),
      release('c', 2),
      release('d', 18),
      release('e', 17),
      release('f', 16),
      release('g', 15),
      release('h', 14),
    ];
    expect(retained(releases, now)).toEqual(['b', 'd', 'e', 'f', 'g', 'h', 'c', 'a']);
  });

  it('keeps the last five however old they are, and nothing older beyond the month', () => {
    const releases = [1, 2, 3, 4, 5, 6].map((month) => ({ sha: `m${month}`, created: new Date(Date.UTC(2026, month, 1)) }));
    expect(retained(releases, now)).toEqual(['m6', 'm5', 'm4', 'm3', 'm2']);
  });
});
