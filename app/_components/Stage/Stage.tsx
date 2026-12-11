'use client';

import { createParamStore } from '@lab/kit';
import { useEffect, useRef, useState } from 'react';

import { useCurrent } from '@/hooks/use-current';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import type { Entry } from '@/lib/experiments/types';
import { read, write } from '@/lib/stage/address';
import { shortfallOf, type Shortfall } from '@/lib/stage/capabilities';
import { run } from '@/lib/stage/run';

import { Fallback } from './Fallback';

export function Stage({ entry }: { entry: Entry }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = useRef(reduced);
  const [failure, setFailure] = useState<Shortfall | 'error'>();

  useEffect(() => {
    still.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    (async () => {
      const shortfall = await shortfallOf(entry.meta.needs);
      if (cancelled) return;
      if (shortfall) return setFailure(shortfall);

      const { mount, params } = await entry.load();
      if (cancelled) return;
      const store = createParamStore(params, read(params, location.search));
      const unwatch = store.subscribe(() => write(params, store.get()));
      const halt = run(mount, {
        canvas: node,
        params: store,
        still: () => still.current,
        onMounted: ({ engine }) => useCurrent.setState({ engine }),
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
  }, [entry]);

  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} className="block size-full touch-none" />
      {failure && <Fallback slug={entry.slug} reason={failure} />}
    </div>
  );
}
