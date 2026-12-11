'use client';

import { useRef } from 'react';

import { PanelLeftIcon, type PanelLeftIconHandle } from '@/components/icons/panel-left';
import { useIndexShown } from '@/hooks/use-index-shown';

export function IndexToggle() {
  const [shown, setShown] = useIndexShown();
  const icon = useRef<PanelLeftIconHandle>(null);
  return (
    <button
      type="button"
      aria-label={shown ? 'Hide the index' : 'Show the index'}
      aria-pressed={shown}
      onPointerEnter={() => icon.current?.startAnimation()}
      onClick={() => setShown(!shown)}
      className="pointer-events-auto grid size-7 cursor-pointer place-items-center rounded-md text-ink-muted outline-none transition-[color,scale] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring active:scale-95 aria-pressed:text-ink"
    >
      <PanelLeftIcon ref={icon} size={16} />
    </button>
  );
}
