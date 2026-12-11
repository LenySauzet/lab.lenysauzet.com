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
  media?: string;
  fade?: boolean;
  onReady?: () => void;
}

export function Stage({ load, needs, media, fade = true, onReady }: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = useRef(reduced);
  const [failure, setFailure] = useState<Shortfall | 'error'>();
  const [shown, setShown] = useState(false);
  const ready = useRef(onReady);

  useEffect(() => {
    still.current = reduced;
    ready.current = onReady;
  }, [reduced, onReady]);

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
        return ready.current?.();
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
          useCurrent.setState({ store, engine });
          setShown(true);
          ready.current?.();
        },
        onError: () => {
          setFailure('error');
          ready.current?.();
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
      ready.current?.();
    });

    return () => {
      cancelled = true;
      stop?.();
      setFailure(undefined);
    };
  }, [load, needs]);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        className={cn(
          'block size-full touch-none object-cover opacity-0',
          fade && 'transition-opacity duration-700 ease-out motion-reduce:transition-none',
          shown && 'opacity-100',
        )}
      />
      {failure && <Fallback media={media} reason={failure} />}
    </div>
  );
}
