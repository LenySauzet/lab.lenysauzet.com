export const SPACING = 14;
const ROW = 2;

export const tickCount = (height: number) => Math.max(0, Math.floor(height / SPACING));

export function rowTicks(count: number, rows: number): number[] {
  if (rows === 0) return [];
  const step = rows * ROW <= count ? ROW : 1;
  const start = Math.max(0, Math.floor((count - (rows - 1) * step - 1) / 2));
  return Array.from({ length: rows }, (_, index) => start + index * step);
}

export const tickTop = (tick: number, count: number, height: number) =>
  (height - (count - 1) * SPACING) / 2 + tick * SPACING;
