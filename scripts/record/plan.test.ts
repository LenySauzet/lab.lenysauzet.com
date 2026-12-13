import { describe, expect, it } from 'vitest';

import { encodeArgs, FADE_FRAMES, FRAMES, isBlank, pointerAt, RECORDING, stillArgs } from './plan';

describe('pointerAt', () => {
  it('comes back to where it started once the loop is over, so the motion has no seam', () => {
    const loop = RECORDING.seconds * RECORDING.fps;
    for (const frame of [0, 7, 100]) {
      expect(pointerAt(frame + loop).x).toBeCloseTo(pointerAt(frame).x);
      expect(pointerAt(frame + loop).y).toBeCloseTo(pointerAt(frame).y);
    }
  });

  it('stays inside the viewport', () => {
    for (let frame = -FADE_FRAMES; frame < FRAMES; frame++) {
      const { x, y } = pointerAt(frame);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(RECORDING.viewport.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(RECORDING.viewport.height);
    }
  });
});

describe('encodeArgs', () => {
  const args = encodeArgs({ video: 'video.mp4', preview: 'preview.mp4' });
  const graph = args[args.indexOf('-filter_complex') + 1];

  it('records the fade on top of the loop, and folds it back over its start', () => {
    expect(graph).toContain(`trim=end_frame=${FADE_FRAMES}`);
    expect(graph).toContain(`trim=start_frame=${FADE_FRAMES}`);
    expect(graph).toContain(`xfade=transition=fade:duration=${RECORDING.fade}:offset=${RECORDING.seconds - RECORDING.fade}`);
  });

  it('writes the full video and its small preview from the one capture', () => {
    expect(args.slice(-1)).toEqual(['preview.mp4']);
    expect(args).toContain('video.mp4');
    expect(graph).toContain(`scale=${RECORDING.thumbnail}:-2`);
  });
});

describe('stillArgs', () => {
  it('writes the poster at full size and the thumbnail at the preview size, from the first frame of the loop', () => {
    const args = stillArgs('still.png', { poster: 'poster.jpg', thumbnail: 'thumbnail.jpg' });
    expect(args.slice(args.indexOf('-i'), args.indexOf('-i') + 2)).toEqual(['-i', 'still.png']);
    expect(args[args.indexOf('poster.jpg') - 3]).toBe('[full]');
    expect(args[args.indexOf('thumbnail.jpg') - 3]).toBe('[thumb]');
    expect(args[args.indexOf('-filter_complex') + 1]).toContain(`scale=${RECORDING.thumbnail}:-2`);
  });
});

describe('isBlank', () => {
  it('flags a frame with no contrast, and passes a dark scene with any light in it', () => {
    expect(isBlank(16, 16)).toBe(true);
    expect(isBlank(16, 20)).toBe(true);
    expect(isBlank(16, 60)).toBe(false);
  });
});
