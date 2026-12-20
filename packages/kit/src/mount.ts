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

export interface PointerFeed {
  readonly at: Pointer | undefined;
}

interface Context<S extends Schema> {
  size: Size;
  params: ParamStore<S>;
  pointer: PointerFeed;
  signal: AbortSignal;
}

export interface MountContext<S extends Schema = Schema> extends Context<S> {
  canvas: HTMLCanvasElement;
}

export interface ViewContext<S extends Schema = Schema> extends Context<S> {
  root: HTMLElement;
}

export interface Mounted {
  engine?: string;
  frame?(frame: Frame): void;
  resize?(size: Size): void;
  dispose?(): void;
}

export type Mount<S extends Schema = Schema> = (context: MountContext<S>) => Mounted | Promise<Mounted>;

export type View<S extends Schema = Schema> = ((context: ViewContext<S>) => Mounted | Promise<Mounted>) & {
  readonly surface: 'dom';
};

export const defineMount = <S extends Schema>(mount: Mount<S>): Mount<S> => mount;

export const defineView = <S extends Schema>(view: (context: ViewContext<S>) => Mounted | Promise<Mounted>): View<S> =>
  Object.assign(view, { surface: 'dom' as const });

export const isView = <S extends Schema>(mount: Mount<S> | View<S>): mount is View<S> => 'surface' in mount;
