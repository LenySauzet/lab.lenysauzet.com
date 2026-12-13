'use client';

import { useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const IN_USE = 'input, [role=option], :focus-visible';

export function usePanelRest(panel: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(true);
  const [held, setHeld] = useState(false);

  const recheck = () =>
    requestAnimationFrame(() => {
      const active = document.activeElement;
      const ours = active instanceof HTMLElement && (panel.current?.contains(active) || !!active.closest('[role=listbox]'));
      setHeld(!!ours && active.matches(IN_USE));
    });

  return {
    resting: !near && !held,
    watch: {
      onPointerEnter: () => setNear(true),
      onPointerLeave: (event: PointerEvent) => event.pointerType !== 'touch' && setNear(false),
      onFocus: recheck,
      onBlur: recheck,
      onKeyUp: (event: KeyboardEvent) => event.key === 'Escape' && recheck(),
    },
  };
}
