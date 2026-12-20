import type { Pointer, PointerFeed } from '@lab/kit';

let user: Pointer | undefined;
let demo: Pointer | undefined;

export function trackPointer() {
  const follow = (event: PointerEvent) => {
    if (event.isTrusted) user = { x: event.clientX, y: event.clientY };
  };
  window.addEventListener('pointermove', follow, { capture: true, passive: true });
  return () => window.removeEventListener('pointermove', follow, { capture: true });
}

export const lastPointer = () => user;

export const steer = (at: Pointer | undefined) => {
  demo = at;
};

export const stagePointer: PointerFeed = {
  get at() {
    return demo ?? user;
  },
};
