interface Named {
  label?: string;
  description?: string;
}

export interface Slider extends Named {
  kind: 'slider';
  min: number;
  max: number;
  step?: number;
  default: number;
  unit?: string;
}

export interface Color extends Named {
  kind: 'color';
  default: string;
  alpha?: boolean;
}

export interface Select<O extends string = string> extends Named {
  kind: 'select';
  options: readonly O[];
  default: O;
}

export interface Toggle extends Named {
  kind: 'toggle';
  default: boolean;
}

export interface Vector2 extends Named {
  kind: 'vector2';
  min: number;
  max: number;
  step?: number;
  default: readonly [number, number];
}

export interface Button extends Named {
  kind: 'button';
}

export interface Group<S extends Schema = Schema> extends Named {
  kind: 'group';
  params: S;
}

export type Control = Slider | Color | Select | Toggle | Vector2 | Button;
export type ValueControl = Exclude<Control, Button>;
export type Schema = { readonly [key: string]: Control | Group };

type ValueOf<C> = C extends Slider
  ? number
  : C extends Color
    ? string
    : C extends Select<infer O>
      ? O
      : C extends Toggle
        ? boolean
        : C extends Vector2
          ? readonly [number, number]
          : never;

type UnionToIntersection<U> = (U extends unknown ? (u: U) => void : never) extends (i: infer I) => void ? I : never;

type Leaves<S extends Schema> = {
  [K in keyof S]: S[K] extends Group<infer G> ? Leaves<G> : S[K] extends Button ? never : { [P in K]: ValueOf<S[K]> };
}[keyof S];

type Flatten<T> = { [K in keyof T]: T[K] };

export type Values<S extends Schema> = Flatten<UnionToIntersection<Leaves<S>>>;
export type Value = number | string | boolean | readonly [number, number];
export type AnyValues = Readonly<Record<string, Value>>;

type ActionKeys<S extends Schema> = {
  [K in keyof S]: S[K] extends Group<infer G> ? ActionKeys<G> : S[K] extends Button ? K : never;
}[keyof S];

export type Actions<S extends Schema> = Extract<ActionKeys<S>, string>;

export interface Params<S extends Schema = Schema> {
  schema: S;
  controls: ReadonlyMap<string, Control>;
  defaults: Values<S>;
  presets: Readonly<Record<string, Values<S>>>;
}

export const slider = (options: Omit<Slider, 'kind'>): Slider => ({ kind: 'slider', ...options });
export const color = (options: Omit<Color, 'kind'>): Color => ({ kind: 'color', ...options });
export const select = <const O extends string>(options: Omit<Select<O>, 'kind'>): Select<O> => ({
  kind: 'select',
  ...options,
});
export const toggle = (options: Omit<Toggle, 'kind'>): Toggle => ({ kind: 'toggle', ...options });
export const vector2 = (options: Omit<Vector2, 'kind'>): Vector2 => ({ kind: 'vector2', ...options });
export const button = (options: Omit<Button, 'kind'> = {}): Button => ({ kind: 'button', ...options });
export const group = <S extends Schema>(params: S, options: Omit<Group, 'kind' | 'params'> = {}): Group<S> => ({
  kind: 'group',
  params,
  ...options,
});

const HEX = /^#[0-9a-f]{6}$/i;
const HEX_ALPHA = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;

function snap(value: number, min: number, max: number, step: number | undefined): number {
  const clamped = Math.min(max, Math.max(min, value));
  if (!step) return clamped;
  const snapped = min + Math.round((clamped - min) / step) * step;
  return Number(Math.min(max, snapped).toFixed(decimals(step)));
}

export function decimals(step: number | undefined): number {
  if (!step) return 6;
  const [, fraction = ''] = String(step).split('.');
  return fraction.length;
}

export function normalize(control: ValueControl, raw: unknown): Value | undefined {
  switch (control.kind) {
    case 'slider':
      return typeof raw === 'number' && Number.isFinite(raw) ? snap(raw, control.min, control.max, control.step) : undefined;
    case 'color':
      if (typeof raw !== 'string' || !(control.alpha ? HEX_ALPHA : HEX).test(raw)) return undefined;
      return control.alpha && raw.length === 7 ? `${raw.toLowerCase()}ff` : raw.toLowerCase();
    case 'select':
      return typeof raw === 'string' && control.options.includes(raw) ? raw : undefined;
    case 'toggle':
      return typeof raw === 'boolean' ? raw : undefined;
    case 'vector2':
      return Array.isArray(raw) && raw.length === 2 && raw.every((n) => typeof n === 'number' && Number.isFinite(n))
        ? [snap(raw[0], control.min, control.max, control.step), snap(raw[1], control.min, control.max, control.step)]
        : undefined;
  }
}

export function sameValue(a: Value, b: Value): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a[0] === b[0] && a[1] === b[1];
  return a === b;
}

function collect(schema: Schema, into: Map<string, Control>) {
  for (const [key, entry] of Object.entries(schema)) {
    if (entry.kind === 'group') {
      collect(entry.params, into);
      continue;
    }
    if (into.has(key)) throw new Error(`Param "${key}" is declared twice`);
    into.set(key, entry);
  }
}

function strictValue(key: string, control: ValueControl, raw: unknown): Value {
  const value = normalize(control, raw);
  if (value === undefined) throw new Error(`Param "${key}" has an invalid value: ${JSON.stringify(raw)}`);
  return value;
}

export function defineParams<const S extends Schema>(
  schema: S,
  options: { presets?: Record<string, Partial<Values<S>>> } = {},
): Params<S> {
  const controls = new Map<string, Control>();
  collect(schema, controls);

  const defaults: Record<string, Value> = {};
  for (const [key, control] of controls) {
    if (control.kind === 'button') continue;
    if (control.kind === 'select' && !control.options.includes(control.default)) {
      throw new Error(`Param "${key}" defaults to an option it does not list`);
    }
    defaults[key] = strictValue(key, control, control.default);
  }

  const presets: Record<string, Record<string, Value>> = {};
  for (const [name, partial] of Object.entries(options.presets ?? {})) {
    const values: Record<string, Value> = { ...defaults };
    for (const [key, raw] of Object.entries(partial as Record<string, unknown>)) {
      const control = controls.get(key);
      if (!control || control.kind === 'button') throw new Error(`Preset "${name}" sets unknown param "${key}"`);
      values[key] = strictValue(key, control, raw);
    }
    presets[name] = values;
  }

  return {
    schema,
    controls,
    defaults: defaults as Values<S>,
    presets: presets as Record<string, Values<S>>,
  };
}

export function matchPreset<S extends Schema>(params: Params<S>, values: AnyValues): string | undefined {
  return Object.entries(params.presets).find(([, preset]) =>
    Object.entries(preset as AnyValues).every(([key, value]) => sameValue(value, values[key])),
  )?.[0];
}
