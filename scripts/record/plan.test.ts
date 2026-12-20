import { describe, expect, it } from 'vitest';

import {
  CROSSFADE,
  encodeArgs,
  FADE_FRAMES,
  FRAMES,
  isBlank,
  pointerAt,
  readSimilarity,
  RECORDING,
  seamFor,
  stillArgs,
} from './plan';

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
  const out = { video: 'video.mp4', preview: 'preview.mp4' };
  const graphOf = (args: string[]) => args[args.indexOf('-filter_complex') + 1];

  it('folds the frames past the loop back over its start, so a loop that comes home has no seam', () => {
    const graph = graphOf(encodeArgs('master.mkv', out, 240, CROSSFADE));
    expect(graph).toContain(`trim=end_frame=${FADE_FRAMES}`);
    expect(graph).toContain(`trim=start_frame=${FADE_FRAMES}:end_frame=${240 + FADE_FRAMES}`);
    expect(graph).toContain(
      `xfade=transition=fade:duration=${RECORDING.fade}:offset=${(240 / RECORDING.fps - RECORDING.fade).toFixed(3)}`,
    );
  });

  it('dips through the stage background instead when the loop ends somewhere else, so two layouts never overlap', () => {
    const graph = graphOf(encodeArgs('master.mkv', out, 300, { kind: 'dip', background: '0x0b0d10' }));
    expect(graph).toContain('trim=end_frame=300');
    expect(graph).toContain(`fade=t=in:d=${RECORDING.dip}:color=0x0b0d10`);
    expect(graph).toContain(`fade=t=out:st=${(10 - RECORDING.dip).toFixed(3)}:d=${RECORDING.dip}:color=0x0b0d10`);
    expect(graph).not.toContain('xfade');
  });

  it('writes the full video and its small preview from the master', () => {
    const args = encodeArgs('master.mkv', out, 240, CROSSFADE);
    expect(args.slice(args.indexOf('-i'), args.indexOf('-i') + 2)).toEqual(['-i', 'master.mkv']);
    expect(args.slice(-1)).toEqual(['preview.mp4']);
    expect(args).toContain('video.mp4');
    expect(graphOf(args)).toContain(`scale=${RECORDING.thumbnail}:-2`);
  });
});

describe('seamFor', () => {
  it('crossfades a loop that comes back to its first frame, and dips one that does not', () => {
    expect(seamFor(0.999, '0x000000')).toBe(CROSSFADE);
    expect(seamFor(0.9, '0x000000')).toEqual({ kind: 'dip', background: '0x000000' });
  });
});

describe('readSimilarity', () => {
  it('reads the overall score from ffmpeg ssim stats, and treats a missing one as unlike', () => {
    expect(readSimilarity('n:1 Y:0.991 U:0.998 V:0.997 All:0.993412 (21.8)')).toBe(0.993412);
    expect(readSimilarity('')).toBe(0);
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
