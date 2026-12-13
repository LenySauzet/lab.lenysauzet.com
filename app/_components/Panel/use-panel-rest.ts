'use client';

import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const IN_USE = 'input, :focus-visible';
const POPUP = '[data-panel-popup]';
const DELAY = 500;
const WAKE = 150;

export function usePanelRest(panel: RefObject<HTMLElement | null>) {
  const [resting, setResting] = useState(true);
  const state = useRef({ near: false, held: false, resting: true, woke: 0, timer: 0, frame: 0 });

  const rest = (value: boolean) => {
    const live = state.current;
    if (value === live.resting) return;
    live.resting = value;
    if (!value) live.woke = performance.now();
    setResting(value);
  };

  const update = () => {
    const live = state.current;
    window.clearTimeout(live.timer);
    if (live.near || live.held) return rest(false);
    if (performance.now() - live.woke < WAKE) return rest(true);
    live.timer = window.setTimeout(() => rest(true), DELAY);
  };

  const settle = useEffectEvent(() => {
    state.current.near = !matchMedia('(hover: hover)').matches || !!panel.current?.matches(':hover');
    update();
  });

  useEffect(() => {
    const live = state.current;
    live.frame = requestAnimationFrame(settle);
    return () => {
      cancelAnimationFrame(live.frame);
      window.clearTimeout(live.timer);
    };
  }, []);

  const recheck = () => {
    cancelAnimationFrame(state.current.frame);
    state.current.frame = requestAnimationFrame(() => {
      const active = document.activeElement;
      const ours = active instanceof HTMLElement && !!panel.current?.contains(active);
      state.current.held = (active instanceof HTMLElement && !!active.closest(POPUP)) || (ours && active.matches(IN_USE));
      update();
    });
  };

  return {
    resting,
    watch: {
      onPointerEnter: () => {
        state.current.near = true;
        update();
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        state.current.near = false;
        update();
      },
      onFocus: recheck,
      onBlur: recheck,
      onKeyUp: (event: KeyboardEvent) => event.key === 'Escape' && recheck(),
    },
  };
}
