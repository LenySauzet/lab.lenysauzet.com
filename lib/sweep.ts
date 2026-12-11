import { prefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

// The new page is snapshotted when `update` settles, so it must resolve once that page is drawn.
export function sweep(update: () => void | Promise<void>): Promise<void> {
  if (prefersReducedMotion() || !document.startViewTransition) return Promise.resolve(update());
  return document.startViewTransition(update).finished;
}
