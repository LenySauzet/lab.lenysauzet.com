'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { sweep } from '@/lib/sweep';

import { useCurrent } from './use-current';

const SETTLE = 300;
const PATIENCE = 2500;

const drawn = (id: string) =>
  new Promise<void>((resolve) => {
    const done = () => {
      unsubscribe();
      clearTimeout(timer);
      resolve();
    };
    const unsubscribe = useCurrent.subscribe((state) => state.drawn === id && done());
    const timer = setTimeout(done, PATIENCE);
    if (useCurrent.getState().drawn === id) done();
  });

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (slug: string) => {
      if (useCurrent.getState().drawn === slug) return;
      useCurrent.setState({ heading: slug });
      setTimeout(
        () => {
          useCurrent.setState({ sweeping: true });
          sweep(async () => {
            router.push(`/${slug}`, { scroll: false });
            await drawn(slug);
          }).finally(() => useCurrent.setState({ sweeping: false }));
        },
        SETTLE,
      );
    },
    [router],
  );
}
