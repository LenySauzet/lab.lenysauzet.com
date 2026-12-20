import { isView, type Mount, type Mounted, type ParamStore, type PointerFeed, type Size, type View } from '@lab/kit';

const MAX_DPR = 2;
const MAX_DELTA = 0.1;
const SETTLE = 120;

const NOWHERE: PointerFeed = { at: undefined };

export type Read = (canvas: HTMLCanvasElement) => void;

export interface Clock {
  request: (callback: (now: number) => void) => number;
  cancel: (handle: number) => void;
}

export interface RunOptions {
  surface: HTMLElement;
  params: ParamStore;
  still: () => boolean;
  onMounted?: (mounted: Mounted) => void;
  onError?: (error: unknown) => void;
  pointer?: PointerFeed;
  clock?: Clock;
}

const browserClock: Clock = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
};

export function measure(surface: HTMLElement, ratio: number): Size {
  const dpr = Math.min(ratio, MAX_DPR);
  const width = surface.clientWidth;
  const height = surface.clientHeight;
  if (surface instanceof HTMLCanvasElement) {
    surface.width = Math.max(1, Math.round(width * dpr));
    surface.height = Math.max(1, Math.round(height * dpr));
  }
  return { width, height, dpr };
}

export function run(
  mount: Mount | View,
  { surface, params, still, pointer = NOWHERE, onMounted, onError, clock = browserClock }: RunOptions,
) {
  const canvas = surface instanceof HTMLCanvasElement ? surface : undefined;
  const controller = new AbortController();
  let mounted: Mounted | undefined;
  let handle: number | undefined;
  let last: number | undefined;
  let time = 0;
  let dirty = true;
  let resizing = false;
  let settlesAt: number | undefined;
  let reads: Read[] = [];

  const unsubscribe = params.subscribe(() => {
    dirty = true;
  });

  const tick = (now: number) => {
    const delta = last === undefined ? 0 : Math.min(MAX_DELTA, (now - last) / 1000);
    last = now;
    if (resizing && settlesAt === undefined) settlesAt = now + SETTLE;
    if (resizing && settlesAt !== undefined && now >= settlesAt) {
      resizing = false;
      settlesAt = undefined;
      mounted?.resize?.(measure(surface, devicePixelRatio));
      dirty = true;
    }
    const moving = !still();
    if (moving) time += delta;
    if (moving || dirty) {
      dirty = false;
      mounted?.frame?.({ time, delta: moving ? delta : 0 });
      const due = reads;
      reads = [];
      if (canvas) due.forEach((read) => read(canvas));
    }
    handle = clock.request(tick);
  };

  const resized = new ResizeObserver(() => {
    resizing = true;
    settlesAt = undefined;
  });

  Promise.resolve()
    .then(() => {
      if (controller.signal.aborted) return undefined;
      const context = { size: measure(surface, devicePixelRatio), params, pointer, signal: controller.signal };
      if (isView(mount)) return mount({ ...context, root: surface });
      if (!canvas) throw new Error('A canvas experiment needs a canvas');
      return mount({ ...context, canvas });
    })
    .then((result) => {
      if (!result) return;
      if (controller.signal.aborted) {
        result.dispose?.();
        return;
      }
      mounted = result;
      onMounted?.(result);
      if (isView(mount)) return;
      resized.observe(surface);
      handle = clock.request(tick);
    })
    .catch((error: unknown) => {
      if (!controller.signal.aborted) onError?.(error);
    });

  return {
    stop: () => {
      controller.abort();
      if (handle !== undefined) clock.cancel(handle);
      resized.disconnect();
      unsubscribe();
      mounted?.dispose?.();
    },
    capture:
      canvas &&
      ((read: Read) => {
        reads.push(read);
        dirty = true;
      }),
  };
}
