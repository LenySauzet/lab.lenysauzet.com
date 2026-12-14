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

export type Demo = readonly Step[];

export const defineDemo = (steps: Demo): Demo => steps;

export const isSpot = (place: Place | Offset): place is Spot => 'x' in place;

export const isOffset = (place: Place | Offset): place is Offset => 'dx' in place;
