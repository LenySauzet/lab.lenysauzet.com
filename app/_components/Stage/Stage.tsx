'use client';

import { createParamStore, type Needs } from '@lab/kit';
import { useEffect, useRef, useState } from 'react';

import { useCurrent } from '@/hooks/use-current';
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
  const [fades] = useState(() => useCurrent.getState().drawn === undefined);

  useEffect(() => {
    still.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    (async () => {
      const shortfall = await shortfallOf(needs);
      if (cancelled) return;
      if (shortfall) {
        setFailure(shortfall);
        return useCurrent.setState({ drawn: id });
      }

      const { mount, params } = await load();
      if (cancelled) return;
      const store = createParamStore(params, read(params, location.search));
      const unwatch = store.subscribe(() => write(params, store.get()));
      const halt = run(mount, {
        canvas: node,
        params: store,
        still: () => still.current,
        pointer: lastPointer(),
        onMounted: ({ engine }) => {
          useCurrent.setState({ store, engine, drawn: id });
          setShown(true);
        },
        onError: () => {
          setFailure('error');
          useCurrent.setState({ drawn: id });
        },
      });
      stop = () => {
        halt();
        unwatch();
        if (useCurrent.getState().store === store) useCurrent.setState({ store: undefined, engine: undefined });
      };
    })().catch(() => {
      if (cancelled) return;
      setFailure('error');
      useCurrent.setState({ drawn: id });
    });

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
