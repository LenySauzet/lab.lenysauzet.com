import { prefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

export function sweep(update: () => void) {
  if (prefersReducedMotion() || !document.startViewTransition) return update();
  document.startViewTransition(update);
}
