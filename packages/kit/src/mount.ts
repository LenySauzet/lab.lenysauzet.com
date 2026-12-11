import type { Schema } from './params';
import type { ParamStore } from './store';

export interface Size {
  width: number;
  height: number;
  dpr: number;
}

export interface Frame {
  time: number;
  delta: number;
}

export interface Pointer {
  x: number;
  y: number;
}

export interface MountContext<S extends Schema = Schema> {
  canvas: HTMLCanvasElement;
  size: Size;
  params: ParamStore<S>;
  pointer?: Pointer;
  signal: AbortSignal;
}

export interface Mounted {
  engine?: string;
  frame?(frame: Frame): void;
  resize?(size: Size): void;
  dispose?(): void;
}

export type Mount<S extends Schema = Schema> = (context: MountContext<S>) => Mounted | Promise<Mounted>;

export const defineMount = <S extends Schema>(mount: Mount<S>): Mount<S> => mount;
