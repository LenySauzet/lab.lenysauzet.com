'use client';

import type { ParamStore, Value } from '@lab/kit';
import { useCallback, useSyncExternalStore } from 'react';

export function useParam(store: ParamStore, key: string): Value {
  const subscribe = useCallback((change: () => void) => store.on(key as never, change), [store, key]);
  const read = () => store.get(key as never) as Value;
  return useSyncExternalStore(subscribe, read, read);
}
