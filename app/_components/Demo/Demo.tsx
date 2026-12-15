'use client';

import type { Demo as Script } from '@lab/kit';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { useDemo } from '@/hooks/use-demo';
import { play } from '@/lib/demo/play';
import { steer } from '@/lib/stage/pointer';

import { Cursor, type CursorHandle } from './Cursor';

const ASKED = 'demo';
const INTERRUPTS = ['pointerdown', 'wheel', 'keydown'] as const;
const HOVERS = [
  'pointermove',
  'pointerover',
  'pointerout',
  'pointerenter',
  'pointerleave',
  'mousemove',
  'mouseover',
  'mouseout',
  'mouseenter',
  'mouseleave',
] as const;

interface DemoProps {
  demo: Script;
  root: HTMLElement;
}

export function Demo({ demo, root }: DemoProps) {
  const playing = useDemo((state) => state.playing);
  const setPlaying = useDemo((state) => state.setPlaying);
  const cursor = useRef<CursorHandle>(null);

  useEffect(() => {
    if (new URLSearchParams(location.search).has(ASKED)) setPlaying(true);
    return () => setPlaying(false);
  }, [setPlaying]);

  useEffect(() => {
    if (!playing) return;
    const controller = new AbortController();
    const inStage = (event: Event) => event.target instanceof Node && root.contains(event.target);
    const interrupt = (event: Event) => {
      if (!event.isTrusted) return;
      if (inStage(event) || (event instanceof KeyboardEvent && event.key === 'Escape')) setPlaying(false);
    };
    const mute = (event: Event) => {
      if (event.isTrusted) event.stopPropagation();
    };
    const options = { capture: true, passive: true };
    for (const type of INTERRUPTS) window.addEventListener(type, interrupt, options);
    for (const type of HOVERS) root.addEventListener(type, mute, options);
    play(demo, {
      root,
      signal: controller.signal,
      loop: true,
      draw: (state) => {
        steer(state.at);
        cursor.current?.draw(state);
      },
      onLap: (lap) => {
        root.dataset.lap = String(lap);
      },
    }).catch((error: unknown) => {
      console.error(error);
      setPlaying(false);
    });
    return () => {
      controller.abort();
      steer(undefined);
      delete root.dataset.lap;
      for (const type of INTERRUPTS) window.removeEventListener(type, interrupt, options);
      for (const type of HOVERS) root.removeEventListener(type, mute, options);
    };
  }, [playing, demo, root, setPlaying]);

  return createPortal(<Cursor ref={cursor} shown={playing} color={demo.color} />, document.body);
}
