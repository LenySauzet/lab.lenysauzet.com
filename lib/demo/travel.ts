import type { Spot } from '@lab/kit';

const BASE = 240;
const PER_DOUBLING = 130;
const FASTEST = 260;
const SLOWEST = 1100;
const ARC = 0.08;

export function travelTime(from: Spot, to: Spot) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return Math.min(SLOWEST, Math.max(FASTEST, BASE + PER_DOUBLING * Math.log2(1 + distance / 40)));
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function along(from: Spot, to: Spot, t: number): Spot {
  const eased = easeInOut(Math.min(Math.max(t, 0), 1));
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const bulge = 4 * eased * (1 - eased) * ARC;
  return { x: from.x + dx * eased - dy * bulge, y: from.y + dy * eased + dx * bulge };
}
