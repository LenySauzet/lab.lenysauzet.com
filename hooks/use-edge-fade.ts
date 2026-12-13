'use client';

import { useCallback, useRef } from 'react';

const fadeMask = (reach: number, top: number, bottom: number) => {
  const head = reach * top;
  const foot = reach * bottom;
  return [
    'linear-gradient(to bottom',
    'transparent 0',
    `oklch(0 0 0 / 0.35) ${head * 0.4}px`,
    `black ${head}px`,
    `black calc(100% - ${foot}px)`,
    `oklch(0 0 0 / 0.35) calc(100% - ${foot * 0.4}px)`,
    'transparent 100%)',
  ].join(', ');
};

export const edgeRamp = (edge: 'top' | 'bottom') =>
  `linear-gradient(to ${edge === 'top' ? 'bottom' : 'top'}, black 0%, transparent 100%)`;

export function useEdgeFade(reach = 80) {
  const blurs = useRef<(HTMLDivElement | null)[]>([]);

  const watch = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    // Written to the nodes, not state, or every scroll frame renders the whole list.
    const draw = () => {
      const below = node.scrollHeight - node.clientHeight - node.scrollTop;
      const top = Math.min(1, node.scrollTop / reach);
      const bottom = Math.min(1, Math.max(0, below) / reach);
      node.style.maskImage = fadeMask(reach, top, bottom);
      node.style.webkitMaskImage = fadeMask(reach, top, bottom);
      blurs.current.forEach((blur, index) => {
        if (blur) blur.style.opacity = String(index === 0 ? top : bottom);
      });
    };
    const resized = new ResizeObserver(draw);
    const observe = () => [node, ...node.children].forEach((child) => resized.observe(child));
    observe();
    const refilled = new MutationObserver(() => {
      observe();
      draw();
    });
    refilled.observe(node, { childList: true, subtree: true });
    node.addEventListener('scroll', draw, { passive: true });
    draw();
    return () => {
      resized.disconnect();
      refilled.disconnect();
      node.removeEventListener('scroll', draw);
    };
  }, [reach]);

  const blur = useCallback(
    (index: 0 | 1) => (node: HTMLDivElement | null) => {
      blurs.current[index] = node;
    },
    [],
  );

  return { watch, blur };
}
