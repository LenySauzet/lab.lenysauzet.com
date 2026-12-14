import { createParamStore, defineParams, defineView, slider, type Mounted } from '@lab/kit';
import { describe, expect, it, vi } from 'vitest';

import { measure, run, type Clock } from './run';

const params = defineParams({ speed: slider({ min: 0, max: 1, default: 0.5 }) });

function manualClock() {
  let pending: ((now: number) => void) | undefined;
  const clock: Clock = {
    request: (callback) => {
      pending = callback;
      return 1;
    },
    cancel: () => {
      pending = undefined;
    },
  };
  return { clock, step: (now: number) => pending?.(now) };
}

const settle = () => new Promise((resolve) => setTimeout(resolve));

function canvasOf(width: number, height: number) {
  const canvas = document.createElement('canvas');
  Object.defineProperties(canvas, { clientWidth: { value: width }, clientHeight: { value: height } });
  return canvas;
}

describe('measure', () => {
  it('sizes the buffer in device pixels, the ratio capped at 2', () => {
    const canvas = canvasOf(300, 200);
    expect(measure(canvas, 3)).toEqual({ width: 300, height: 200, dpr: 2 });
    expect([canvas.width, canvas.height]).toEqual([600, 400]);
  });
});

describe('run', () => {
  it('advances time by the frame delta, capped so a resumed tab does not jump', async () => {
    const frame = vi.fn();
    const { clock, step } = manualClock();
    const { stop } = run(() => ({ frame }), {
      surface: canvasOf(10, 10),
      params: createParamStore(params),
      still: () => false,
      clock,
    });
    await settle();
    step(1000);
    step(1016);
    step(9000);
    expect(frame.mock.calls.map(([f]) => Number(f.time.toFixed(3)))).toEqual([0, 0.016, 0.116]);
    stop();
  });

  it('holds time still under reduced motion and draws again only when a param changes', async () => {
    const frame = vi.fn();
    const { clock, step } = manualClock();
    const store = createParamStore(params);
    const { stop } = run(() => ({ frame }), { surface: canvasOf(10, 10), params: store, still: () => true, clock });
    await settle();
    step(0);
    step(16);
    expect(frame).toHaveBeenCalledTimes(1);
    store.set({ speed: 0.9 });
    step(32);
    expect(frame).toHaveBeenCalledTimes(2);
    expect(frame.mock.calls[1][0]).toEqual({ time: 0, delta: 0 });
    stop();
  });

  it('reads the canvas right after the frame a capture draws, still or not', async () => {
    const calls: string[] = [];
    const { clock, step } = manualClock();
    const canvas = canvasOf(10, 10);
    const { stop, capture } = run(() => ({ frame: () => calls.push('frame') }), {
      surface: canvas,
      params: createParamStore(params),
      still: () => true,
      clock,
    });
    await settle();
    step(0);
    capture?.((read) => calls.push(read === canvas ? 'read' : 'wrong canvas'));
    step(16);
    step(32);
    expect(calls).toEqual(['frame', 'frame', 'read']);
    stop();
  });

  it('resizes in a frame that draws, once the size has held still', async () => {
    const calls: string[] = [];
    let observed: ResizeObserverCallback = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          observed = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const { clock, step } = manualClock();
    const { stop } = run(() => ({ resize: () => calls.push('resize'), frame: () => calls.push('frame') }), {
      surface: canvasOf(10, 10),
      params: createParamStore(params),
      still: () => true,
      clock,
    });
    await settle();
    step(0);
    observed([], {} as ResizeObserver);
    step(16);
    observed([], {} as ResizeObserver);
    step(100);
    expect(calls).toEqual(['frame']);
    step(300);
    expect(calls).toEqual(['frame', 'resize', 'frame']);
    stop();
    vi.unstubAllGlobals();
  });

  it('stops drawing and disposes once stopped', async () => {
    const frame = vi.fn();
    const dispose = vi.fn();
    const { clock, step } = manualClock();
    const { stop } = run(() => ({ frame, dispose }), {
      surface: canvasOf(10, 10),
      params: createParamStore(params),
      still: () => false,
      clock,
    });
    await settle();
    step(0);
    stop();
    step(16);
    expect(frame).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it('disposes once stopped, even when the mount resolves after the stop', async () => {
    const dispose = vi.fn();
    let resolve: (mounted: Mounted) => void = () => {};
    const { stop } = run(() => new Promise<Mounted>((done) => (resolve = done)), {
      surface: canvasOf(10, 10),
      params: createParamStore(params),
      still: () => false,
      clock: manualClock().clock,
    });
    await settle();
    stop();
    resolve({ dispose });
    await settle();
    expect(dispose).toHaveBeenCalledTimes(1);
  });

  it('never mounts once stopped before the mount began', async () => {
    const mount = vi.fn(() => ({}));
    const { stop } = run(mount, {
      surface: canvasOf(10, 10),
      params: createParamStore(params),
      still: () => false,
      clock: manualClock().clock,
    });
    stop();
    await settle();
    expect(mount).not.toHaveBeenCalled();
  });

  it('reports a mount that throws', async () => {
    const onError = vi.fn();
    run(
      () => {
        throw new Error('no gpu');
      },
      { surface: canvasOf(10, 10), params: createParamStore(params), still: () => false, onError, clock: manualClock().clock },
    );
    await settle();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'no gpu' }));
  });

  it('never asks a view for a frame', async () => {
    const { clock } = manualClock();
    const request = vi.spyOn(clock, 'request');
    const { stop } = run(
      defineView(() => ({})),
      {
        surface: document.createElement('div'),
        params: createParamStore(params),
        still: () => false,
        clock,
      },
    );
    await Promise.resolve();
    await Promise.resolve();
    expect(request).not.toHaveBeenCalled();
    stop();
  });

  it('hands a view its element, leaves its size alone and offers no pixels to read', async () => {
    const root = document.createElement('div');
    Object.defineProperties(root, { clientWidth: { value: 300 }, clientHeight: { value: 200 } });
    const view = vi.fn(() => ({}));
    const { stop, capture } = run(defineView(view), {
      surface: root,
      params: createParamStore(params),
      still: () => false,
      clock: manualClock().clock,
    });
    await settle();
    expect(view).toHaveBeenCalledWith(
      expect.objectContaining({ root, size: { width: 300, height: 200, dpr: expect.any(Number) } }),
    );
    expect(view.mock.calls[0]).not.toHaveProperty('0.canvas');
    expect(capture).toBeUndefined();
    stop();
  });

  it('refuses a canvas experiment given anything but a canvas', async () => {
    const onError = vi.fn();
    run(() => ({}), {
      surface: document.createElement('div'),
      params: createParamStore(params),
      still: () => false,
      onError,
      clock: manualClock().clock,
    });
    await settle();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'A canvas experiment needs a canvas' }));
  });
});
