import type { Mount, Mounted, ParamStore, Size } from '@lab/kit';

export const MAX_DPR = 2;
const MAX_DELTA = 0.1;

export interface Clock {
  request: (callback: (now: number) => void) => number;
  cancel: (handle: number) => void;
}

export interface RunOptions {
  canvas: HTMLCanvasElement;
  params: ParamStore;
  still: () => boolean;
  onMounted?: (mounted: Mounted) => void;
  onError?: (error: unknown) => void;
  clock?: Clock;
}

const browserClock: Clock = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
};

export function measure(canvas: HTMLCanvasElement, ratio: number): Size {
  const dpr = Math.min(ratio, MAX_DPR);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  return { width, height, dpr };
}

export function run(mount: Mount, { canvas, params, still, onMounted, onError, clock = browserClock }: RunOptions) {
  const controller = new AbortController();
  let mounted: Mounted | undefined;
  let handle: number | undefined;
  let last: number | undefined;
  let time = 0;
  let dirty = true;
  let resizing = false;

  const unsubscribe = params.subscribe(() => {
    dirty = true;
  });

  const tick = (now: number) => {
    const delta = last === undefined ? 0 : Math.min(MAX_DELTA, (now - last) / 1000);
    last = now;
    if (resizing) {
      resizing = false;
      mounted?.resize?.(measure(canvas, devicePixelRatio));
      dirty = true;
    }
    const moving = !still();
    if (moving) time += delta;
    if (moving || dirty) {
      dirty = false;
      mounted?.frame?.({ time, delta: moving ? delta : 0 });
    }
    handle = clock.request(tick);
  };

  const resized = new ResizeObserver(() => {
    resizing = true;
  });

  Promise.resolve()
    .then(() =>
      controller.signal.aborted
        ? undefined
        : mount({ canvas, size: measure(canvas, devicePixelRatio), params, signal: controller.signal }),
    )
    .then((result) => {
      if (!result) return;
      if (controller.signal.aborted) {
        result.dispose?.();
        return;
      }
      mounted = result;
      onMounted?.(result);
      resized.observe(canvas);
      handle = clock.request(tick);
    })
    .catch((error: unknown) => {
      if (!controller.signal.aborted) onError?.(error);
    });

  return () => {
    controller.abort();
    if (handle !== undefined) clock.cancel(handle);
    resized.disconnect();
    unsubscribe();
    mounted?.dispose?.();
  };
}
