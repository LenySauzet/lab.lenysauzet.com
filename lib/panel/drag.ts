const REACH = 80;
const STIFFNESS = 0.55;

const rubber = (distance: number) => Math.sign(distance) * REACH * (1 - 1 / ((Math.abs(distance) / REACH) * STIFFNESS + 1));

export const resist = (offset: number, min: number, max: number) =>
  offset < min ? min + rubber(offset - min) : offset > max ? max + rubber(offset - max) : offset;

export const clamp = (offset: number, min: number, max: number) => Math.min(Math.max(offset, min), max);
