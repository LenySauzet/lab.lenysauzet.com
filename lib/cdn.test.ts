import { describe, expect, it } from 'vitest';

import { mediaOf } from './cdn';

describe('mediaOf', () => {
  const recordings = {
    orb: {
      fingerprint: 'f',
      poster: 'poster-1.jpg',
      thumbnail: 'thumbnail-2.jpg',
      video: 'video-3.mp4',
      preview: 'preview-4.mp4',
    },
  };

  it('points at the recorded files on the CDN', () => {
    expect(mediaOf('orb', recordings)).toEqual({
      poster: 'https://cdn.lenysauzet.com/lab/orb/poster-1.jpg',
      thumbnail: 'https://cdn.lenysauzet.com/lab/orb/thumbnail-2.jpg',
      video: 'https://cdn.lenysauzet.com/lab/orb/video-3.mp4',
      preview: 'https://cdn.lenysauzet.com/lab/orb/preview-4.mp4',
    });
  });

  it('has nothing for what was never recorded', () => {
    expect(mediaOf('cube', recordings)).toBeUndefined();
  });
});
