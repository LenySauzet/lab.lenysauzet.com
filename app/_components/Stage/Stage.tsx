'use client';

import { createParamStore, type Needs } from '@lab/kit';
import { useEffect, useRef, useState } from 'react';

import { useStage } from '@/hooks/use-stage';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import type { Loaded } from '@/lib/experiments/types';
import { read, write } from '@/lib/stage/address';
import { shortfallOf, type Shortfall } from '@/lib/stage/capabilities';
import { lastPointer } from '@/lib/stage/pointer';
import { run } from '@/lib/stage/run';
import { cn } from '@/lib/utils';

import { Fallback } from './Fallback';

interface StageProps {
  load: () => Promise<Loaded>;
  needs: Needs;
  id: string;
  media?: string;
}

export function Stage({ load, needs, id, media }: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = useRef(reduced);
  const [failure, setFailure] = useState<Shortfall | 'error'>();
  const [shown, setShown] = useState(false);
  const [fades] = useState(() => useStage.getState().drawn === undefined);

  useEffect(() => {
    still.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const wanted = () => useStage.getState().wanted === id;
    const fail = (reason: Shortfall | 'error') => {
      setFailure(reason);
      if (wanted()) useStage.setState({ drawn: id, store: undefined, engine: undefined, capture: undefined });
    };

    (async () => {
      const shortfall = await shortfallOf(needs);
      if (cancelled) return;
      if (shortfall) return fail(shortfall);

      const { mount, params } = await load();
      if (cancelled) return;
      const store = createParamStore(params, read(params, location.search));
      const unwatch = store.subscribe(() => write(params, store.get()));
      const { stop: halt, capture } = run(mount, {
        canvas: node,
        params: store,
        still: () => still.current || !!useStage.getState().paused,
        pointer: lastPointer(),
        onMounted: ({ engine }) => {
          if (wanted()) useStage.setState({ store, engine, capture, drawn: id });
          setShown(true);
        },
        onError: () => fail('error'),
      });
      stop = () => {
        halt();
        unwatch();
        if (useStage.getState().store === store) useStage.setState({ store: undefined, engine: undefined, capture: undefined });
      };
    })().catch(() => !cancelled && fail('error'));

    return () => {
      cancelled = true;
      stop?.();
      setFailure(undefined);
    };
  }, [load, needs, id]);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        className={cn(
          'absolute inset-y-0 left-1/2 block h-full w-screen max-w-none -translate-x-1/2 touch-none object-cover opacity-0',
          fades && 'transition-opacity duration-700 ease-out motion-reduce:transition-none',
          shown && 'opacity-100',
        )}
      />
      {failure && <Fallback media={media} reason={failure} />}
    </div>
  );
}
