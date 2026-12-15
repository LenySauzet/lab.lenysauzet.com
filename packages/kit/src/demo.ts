export interface Target {
  role: string;
  name?: string | RegExp;
}

export interface Spot {
  x: number;
  y: number;
}

export type Place = Target | Spot;

export interface Offset {
  dx: number;
  dy: number;
}

export type Step = { move: Place } | { click: Place } | { drag: Place; to: Place | Offset } | { type: string } | { wait: number };

export interface Demo {
  color?: string;
  steps: readonly Step[];
}

export const defineDemo = (demo: Demo): Demo => demo;

export const isSpot = (place: Place | Offset): place is Spot => 'x' in place;

export const isOffset = (place: Place | Offset): place is Offset => 'dx' in place;
