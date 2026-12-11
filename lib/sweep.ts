import { prefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

// The new page is snapshotted when `update` settles, so it must resolve once that page is drawn.
export function sweep(update: () => void | Promise<void>) {
  if (prefersReducedMotion() || !document.startViewTransition) {
    void update();
    return;
  }
  document.startViewTransition(update);
}
