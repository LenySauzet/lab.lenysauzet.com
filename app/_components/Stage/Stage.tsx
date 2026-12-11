'use client';

import { createParamStore, type Needs } from '@lab/kit';
import { useEffect, useRef, useState } from 'react';

import { useCurrent } from '@/hooks/use-current';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import type { Loaded } from '@/lib/experiments/types';
import { read, write } from '@/lib/stage/address';
import { shortfallOf, type Shortfall } from '@/lib/stage/capabilities';
import { run } from '@/lib/stage/run';
import { cn } from '@/lib/utils';

import { Fallback } from './Fallback';

interface StageProps {
  load: () => Promise<Loaded>;
  needs: Needs;
  media?: string;
}

export function Stage({ load, needs, media }: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = useRef(reduced);
  const [failure, setFailure] = useState<Shortfall | 'error'>();
  const [shown, setShown] = useState(false);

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
      if (shortfall) return setFailure(shortfall);

      const { mount, params } = await load();
      if (cancelled) return;
      const store = createParamStore(params, read(params, location.search));
      const unwatch = store.subscribe(() => write(params, store.get()));
      const halt = run(mount, {
        canvas: node,
        params: store,
        still: () => still.current,
        onMounted: ({ engine }) => {
          useCurrent.setState({ engine });
          setShown(true);
        },
        onError: () => setFailure('error'),
      });
      useCurrent.setState({ store });
      stop = () => {
        halt();
        unwatch();
      };
    })().catch(() => !cancelled && setFailure('error'));

    return () => {
      cancelled = true;
      stop?.();
      useCurrent.setState({ store: undefined, engine: undefined });
      setFailure(undefined);
    };
  }, [load, needs]);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        className={cn(
          'block size-full touch-none opacity-0 transition-opacity duration-700 ease-out motion-reduce:transition-none',
          shown && 'opacity-100',
        )}
      />
      {failure && <Fallback media={media} reason={failure} />}
    </div>
  );
}
