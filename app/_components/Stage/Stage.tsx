'use client';

import { createParamStore, isView, type Needs } from '@lab/kit';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useStage } from '@/hooks/use-stage';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import type { Loaded } from '@/lib/experiments/types';
import { read, write } from '@/lib/stage/address';
import { shortfallOf, type Shortfall } from '@/lib/stage/capabilities';
import { lastPointer } from '@/lib/stage/pointer';
import { run } from '@/lib/stage/run';
import { cn } from '@/lib/utils';

import { Demo } from '../Demo';
import { Fallback } from './Fallback';

interface StageProps {
  load: () => Promise<Loaded>;
  needs: Needs;
  id: string;
  media?: string;
}

export function Stage({ load, needs, id, media }: StageProps) {
  const [surface, setSurface] = useState<HTMLElement | null>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [loaded, setLoaded] = useState<Loaded>();
  const reduced = usePrefersReducedMotion();
  const still = useRef(reduced);
  const [failure, setFailure] = useState<Shortfall | 'error'>();
  const [shown, setShown] = useState(false);
  const [fades] = useState(() => useStage.getState().drawn === undefined);

  useEffect(() => {
    still.current = reduced;
  }, [reduced]);

  const wanted = useCallback(() => useStage.getState().wanted === id, [id]);
  const fail = useCallback(
    (reason: Shortfall | 'error') => {
      setFailure(reason);
      if (wanted()) useStage.setState({ drawn: id, store: undefined, engine: undefined, capture: undefined });
    },
    [id, wanted],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const shortfall = await shortfallOf(needs);
      if (cancelled) return;
      if (shortfall) return fail(shortfall);
      const next = await load();
      if (!cancelled) setLoaded(next);
    })().catch(() => !cancelled && fail('error'));
    return () => {
      cancelled = true;
      setLoaded(undefined);
      setFailure(undefined);
    };
  }, [load, needs, fail]);

  useEffect(() => {
    if (!loaded || !surface) return;
    const { mount, params } = loaded;
    const store = createParamStore(params, read(params, location.search));
    const unwatch = store.subscribe(() => write(params, store.get()));
    const { stop, capture } = run(mount, {
      surface,
      params: store,
      still: () => still.current || !!useStage.getState().paused,
      pointer: lastPointer(),
      onMounted: ({ engine }) => {
        if (wanted()) useStage.setState({ store, engine, capture, drawn: id });
        setShown(true);
      },
      onError: () => fail('error'),
    });
    return () => {
      stop();
      unwatch();
      if (useStage.getState().store === store) useStage.setState({ store: undefined, engine: undefined, capture: undefined });
    };
  }, [loaded, surface, id, wanted, fail]);

  const reveal = cn(
    'opacity-0',
    fades && 'transition-opacity duration-700 ease-out motion-reduce:transition-none',
    shown && 'opacity-100',
  );
  return (
    <div ref={setRoot} className="absolute inset-0">
      {loaded && isView(loaded.mount) ? (
        <div ref={setSurface} data-surface="dom" data-ready={shown || undefined} className={cn('absolute inset-0', reveal)} />
      ) : (
        <canvas
          ref={setSurface}
          data-surface="canvas"
          data-ready={shown || undefined}
          className={cn(
            'absolute inset-y-0 left-1/2 block h-full w-screen max-w-none -translate-x-1/2 touch-none object-cover',
            reveal,
          )}
        />
      )}
      {failure && <Fallback media={media} reason={failure} />}
      {shown && loaded?.demo && root && <Demo steps={loaded.demo} root={root} />}
    </div>
  );
}
