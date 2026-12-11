'use client';

import { useEffect, useRef, type RefObject } from 'react';

import { fadeAt } from './edges';

const BLUR = 'blur(10px)';
const GROUND = 'oklch(from var(--background) l c h / 0.6)';

function opacityWithin(node: HTMLElement, root: HTMLElement) {
  let opacity = 1;
  for (let at: HTMLElement | null = node; at && at !== root.parentElement; at = at.parentElement) {
    opacity *= Number(getComputedStyle(at).opacity);
  }
  return opacity;
}

// The list's fade mask stops any backdrop-filter inside it, so the glass is laid from outside.
export function Glass({ list, active, linger }: { list: RefObject<HTMLElement | null>; active: boolean; linger: number }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = layer.current;
    const scroller = list.current;
    if (!host || !scroller) return;
    let frame = 0;
    const draw = () => {
      const box = scroller.getBoundingClientRect();
      const origin = host.getBoundingClientRect();
      const badges = [...scroller.querySelectorAll<HTMLElement>('[data-glass]')];
      while (host.children.length < badges.length)
        host.append(Object.assign(document.createElement('div'), { className: 'absolute' }));
      [...host.children].forEach((pad, index) => {
        const style = (pad as HTMLElement).style;
        const badge = badges[index];
        if (!badge) return void (style.opacity = '0');
        const rect = badge.getBoundingClientRect();
        style.left = `${rect.left - origin.left}px`;
        style.top = `${rect.top - origin.top}px`;
        style.width = `${rect.width}px`;
        style.height = `${rect.height}px`;
        style.borderRadius = getComputedStyle(badge).borderRadius;
        style.background = GROUND;
        style.backdropFilter = BLUR;
        style.setProperty('-webkit-backdrop-filter', BLUR);
        style.opacity = String(opacityWithin(badge, scroller) * fadeAt(rect.top + rect.height / 2 - box.top, box.height));
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    const settle = active ? undefined : setTimeout(() => cancelAnimationFrame(frame), linger);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [list, active, linger]);

  return <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0" />;
}
