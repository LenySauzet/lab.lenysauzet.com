'use client';

import type { Demo as Steps } from '@lab/kit';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { useDemo } from '@/hooks/use-demo';
import { play } from '@/lib/demo/play';

import { Cursor, type CursorHandle } from './Cursor';

const ASKED = 'demo';

interface DemoProps {
  steps: Steps;
  root: HTMLElement;
}

export function Demo({ steps, root }: DemoProps) {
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
    const interrupt = (event: Event) => {
      const outside = !(event.target instanceof Node && root.contains(event.target));
      if (!event.isTrusted || (outside && !(event instanceof KeyboardEvent && event.key === 'Escape'))) return;
      setPlaying(false);
    };
    const events = ['pointerdown', 'wheel', 'keydown'] as const;
    for (const type of events) window.addEventListener(type, interrupt, { capture: true, passive: true });
    play(steps, { root, draw: (state) => cursor.current?.draw(state), signal: controller.signal, loop: true }).catch(
      (error: unknown) => {
        console.error(error);
        setPlaying(false);
      },
    );
    return () => {
      controller.abort();
      for (const type of events) window.removeEventListener(type, interrupt, { capture: true });
    };
  }, [playing, steps, root, setPlaying]);

  return createPortal(<Cursor ref={cursor} shown={playing} />, document.body);
}
