'use client';

import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

export function useStored<T extends string>(key: string, options: readonly T[], fallback: T, server = fallback) {
  const read = () => {
    const stored = localStorage.getItem(key);
    return options.find((option) => option === stored) ?? fallback;
  };
  const value = useSyncExternalStore(subscribe, read, () => server);
  const set = useCallback(
    (next: T) => {
      localStorage.setItem(key, next);
      listeners.forEach((listener) => listener());
    },
    [key],
  );
  return [value, set] as const;
}
