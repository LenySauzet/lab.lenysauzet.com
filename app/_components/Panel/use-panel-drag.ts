'use client';

import { animate, type AnimationPlaybackControls } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

import { prefersReducedMotion } from '@/lib/motion';
import { resist } from '@/lib/panel/drag';
import { clamp } from '@/lib/utils';

const INSET = 16;
const SHORTEST = 160;
const SETTLE = { type: 'spring', stiffness: 400, damping: 34 } as const;
const MOVE = typeof window !== 'undefined' && 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove';

interface Range {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface Held extends Range {
  id: number;
  px: number;
  py: number;
  x: number;
  y: number;
}

export function usePanelDrag(bounds: RefObject<HTMLElement | null>) {
  const panel = useRef<HTMLDivElement>(null);
  const at = useRef({ x: 0, y: 0 });
  const held = useRef<Held>(undefined);
  const settling = useRef<AnimationPlaybackControls>(undefined);
  const release = useRef<() => void>(undefined);
  const [dragging, setDragging] = useState(false);

  useEffect(
    () => () => {
      settling.current?.stop();
      release.current?.();
    },
    [],
  );

  const put = (x: number, y: number) => {
    at.current = { x, y };
    if (!panel.current) return;
    panel.current.style.translate = `${x}px ${y}px`;
    panel.current.style.setProperty('--panel-y', `${y}px`);
  };
  const range = (): Range | undefined => {
    const area = bounds.current?.getBoundingClientRect();
    const box = panel.current?.getBoundingClientRect();
    if (!area || !box) return;
    const { x, y } = at.current;
    return {
      minX: x + area.left + INSET - box.left,
      maxX: x + area.right - INSET - box.right,
      minY: 0,
      maxY: y + area.bottom - INSET - box.top - Math.min(box.height, SHORTEST),
    };
  };

  const fit = useEffectEvent(() => {
    const limits = range();
    if (!limits || held.current) return;
    settling.current?.stop();
    put(clamp(at.current.x, limits.minX, limits.maxX), clamp(at.current.y, limits.minY, limits.maxY));
  });

  useEffect(() => {
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const move = (event: PointerEvent) => {
    const from = held.current;
    if (!from || from.id !== event.pointerId) return;
    put(
      resist(from.x + event.clientX - from.px, from.minX, from.maxX),
      resist(from.y + event.clientY - from.py, from.minY, from.maxY),
    );
  };

  const start = (event: ReactPointerEvent<HTMLElement>) => {
    const limits = range();
    if (!limits || event.button !== 0) return;
    settling.current?.stop();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    handle.addEventListener(MOVE, move as EventListener);
    release.current = () => handle.removeEventListener(MOVE, move as EventListener);
    held.current = { id: event.pointerId, px: event.clientX, py: event.clientY, ...at.current, ...limits };
    setDragging(true);
  };

  const end = () => {
    const from = held.current;
    if (!from) return;
    held.current = undefined;
    release.current?.();
    release.current = undefined;
    setDragging(false);
    const released = at.current;
    const target = { x: clamp(released.x, from.minX, from.maxX), y: clamp(released.y, from.minY, from.maxY) };
    if (prefersReducedMotion()) return put(target.x, target.y);
    settling.current = animate(0, 1, {
      ...SETTLE,
      onUpdate: (done) => put(released.x + (target.x - released.x) * done, released.y + (target.y - released.y) * done),
    });
  };

  return { panel, dragging, start, end };
}
