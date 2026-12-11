const REDUCED = '(prefers-reduced-motion: reduce)';

export const EASE = [0.22, 0.61, 0.36, 1] as const;
export const AT_ONCE = { duration: 0 } as const;

export const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;

export function onReducedMotionChange(change: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}

export function sweep(update: () => void) {
  if (prefersReducedMotion() || !document.startViewTransition) return update();
  document.startViewTransition(update);
}
