export const FIT_RADIUS = 1;

export const fitScale = (radius: number) => (radius > 0 ? FIT_RADIUS / radius : 1);

export const approach = (from: number, to: number, rate: number, delta: number) =>
  to + (from - to) * Math.exp(-rate * delta);

export const pointerAt = (x: number, y: number, width: number, height: number) => ({
  x: width > 0 ? (x / width) * 2 - 1 : 0,
  y: height > 0 ? (y / height) * 2 - 1 : 0,
});
