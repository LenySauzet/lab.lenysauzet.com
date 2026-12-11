'use client';

import { useCallback, type ReactNode } from 'react';

import { CommandList } from '@/components/ui/command';
import { edgeRamp, useEdgeFade } from '@/hooks/use-edge-fade';

export function FadingList({ children }: { children: ReactNode }) {
  const { watch, blur } = useEdgeFade();
  const watchList = useCallback(
    (frame: HTMLDivElement | null) => watch(frame?.querySelector<HTMLElement>('[cmdk-list]') ?? null),
    [watch],
  );

  return (
    // A ref on the wrapper: the dialog portals, and a ref on `CommandList` misses the scrolling node.
    <div ref={watchList} className="relative">
      <CommandList>{children}</CommandList>
      {(['top', 'bottom'] as const).map((edge, index) => (
        <div
          key={edge}
          ref={blur(index as 0 | 1)}
          aria-hidden
          className={`pointer-events-none absolute inset-x-(--rim-width) h-20 opacity-0 ${edge === 'top' ? 'top-0' : 'bottom-(--rim-width) rounded-b-[calc(var(--radius-xl)-var(--rim-width))]'}`}
          style={{
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            maskImage: edgeRamp(edge),
            WebkitMaskImage: edgeRamp(edge),
          }}
        />
      ))}
    </div>
  );
}
