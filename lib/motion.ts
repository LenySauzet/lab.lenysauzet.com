const REDUCED = '(prefers-reduced-motion: reduce)';

export const EASE = [0.22, 0.61, 0.36, 1] as const;
export const AT_ONCE = { duration: 0 } as const;
export const QUICK = { duration: 0.2, ease: 'easeOut' } as const;
export const FOLLOW_SPRING = { stiffness: 632, damping: 41, mass: 1 } as const;
export const MORPH = {
  here: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  away: { opacity: 0, scale: 0.96, filter: 'blur(4px)' },
  transition: { duration: 0.35, ease: EASE },
} as const;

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
