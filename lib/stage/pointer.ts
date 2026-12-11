import type { Pointer } from '@lab/kit';

let last: Pointer | undefined;

export function trackPointer() {
  const follow = (event: PointerEvent) => {
    last = { x: event.clientX, y: event.clientY };
  };
  window.addEventListener('pointermove', follow, { passive: true });
  return () => window.removeEventListener('pointermove', follow);
}

export const lastPointer = () => last;
