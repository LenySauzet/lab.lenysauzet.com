export type Span = readonly [number, number];

const GRIP_INSET = 6;
const GRIP_MARGIN = 5;
const CLEARANCE = 6;
const GIVE_MAX = 6;
const GIVE_FALLOFF = 120;
const STEP_RESISTANCE = 0.2;
const MAX_DOTS = 20;

export const gripAt = (fraction: number, width: number) =>
  Math.min(Math.max(fraction * width - GRIP_INSET, GRIP_MARGIN), width - GRIP_MARGIN);

export const collides = (x: number, [from, to]: Span) => x > from - CLEARANCE && x < to + CLEARANCE;

export function giveOf(raw: number, width: number) {
  const past = raw > 1 ? (raw - 1) * width : raw < 0 ? raw * width : 0;
  const reach = Math.abs(past);
  return (Math.sign(past) * GIVE_MAX * reach) / (reach + GIVE_FALLOFF);
}

export function leanOf(raw: number, settled: number, stepFraction: number) {
  const limit = stepFraction * STEP_RESISTANCE;
  if (!limit) return settled;
  const pulled = Math.min(Math.max(raw, 0), 1);
  return Math.min(Math.max(settled + limit * Math.tanh((pulled - settled) / limit), 0), 1);
}

export function stepsOf(min: number, max: number, step: number | undefined) {
  if (!step || max === min) return 0;
  const steps = Math.round((max - min) / step);
  return steps >= 2 && steps <= MAX_DOTS ? steps : 0;
}

export function dotsOf(steps: number, width: number, clear: readonly Span[]) {
  return Array.from({ length: Math.max(steps - 1, 0) }, (_, index) => (index + 1) / steps).filter(
    (fraction) => !clear.some((span) => collides(fraction * width, span)),
  );
}
