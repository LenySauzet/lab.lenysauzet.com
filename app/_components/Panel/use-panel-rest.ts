'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const IN_USE = 'input, [role=option], :focus-visible';
const DELAY = 500;
const RETURN = 150;

export function usePanelRest(panel: RefObject<HTMLElement | null>) {
  const [resting, setResting] = useState(false);
  const state = useRef({ near: true, held: false, resting: false, woke: 0, timer: 0 });

  useEffect(() => () => window.clearTimeout(state.current.timer), []);

  const rest = (value: boolean) => {
    const now = state.current;
    if (value === now.resting) return;
    now.resting = value;
    if (!value) now.woke = performance.now();
    setResting(value);
  };

  const update = () => {
    const now = state.current;
    window.clearTimeout(now.timer);
    if (now.near || now.held) return rest(false);
    if (performance.now() - now.woke < RETURN) return rest(true);
    now.timer = window.setTimeout(() => rest(true), DELAY);
  };

  const recheck = () =>
    requestAnimationFrame(() => {
      const active = document.activeElement;
      const ours = active instanceof HTMLElement && (panel.current?.contains(active) || !!active.closest('[role=listbox]'));
      state.current.held = !!ours && active.matches(IN_USE);
      update();
    });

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
