export const LOUPE_CELLS = 11;

const GAP = 18;
const MARGIN = 8;

interface Point {
  x: number;
  y: number;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function pixelAt({ x, y }: Point, box: Box, canvas: { width: number; height: number }): Point | undefined {
  if (x < box.left || y < box.top || x >= box.left + box.width || y >= box.top + box.height) return undefined;
  return {
    x: Math.floor(((x - box.left) * canvas.width) / box.width),
    y: Math.floor(((y - box.top) * canvas.height) / box.height),
  };
}

export function cardAt({ x, y }: Point, card: { width: number; height: number }, view: { width: number; height: number }) {
  const right = x + GAP + card.width <= view.width - MARGIN;
  const below = y + GAP + card.height <= view.height - MARGIN;
  return {
    x: right ? x + GAP : Math.max(MARGIN, x - GAP - card.width),
    y: below ? y + GAP : Math.max(MARGIN, y - GAP - card.height),
  };
}
