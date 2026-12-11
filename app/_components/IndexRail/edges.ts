const CLEAR = 72;
const FULL = 176;
const FOOT = 0.86;

export const EDGES = `linear-gradient(to bottom, transparent ${CLEAR}px, black ${FULL}px, black ${FOOT * 100}%, transparent)`;

export function fadeAt(y: number, height: number) {
  if (y <= CLEAR || y >= height) return 0;
  if (y < FULL) return (y - CLEAR) / (FULL - CLEAR);
  const foot = height * FOOT;
  return y <= foot ? 1 : (height - y) / (height - foot);
}
