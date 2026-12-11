import {
  decimals,
  normalize,
  sameValue,
  type AnyValues,
  type Params,
  type Schema,
  type Value,
  type ValueControl,
  type Values,
} from './params';

export const PRESET_KEY = 'preset';

function format(control: ValueControl, value: Value): string {
  switch (control.kind) {
    case 'slider':
      return String(Number((value as number).toFixed(decimals(control.step))));
    case 'vector2': {
      const [x, y] = value as readonly [number, number];
      const places = decimals(control.step);
      return `${Number(x.toFixed(places))},${Number(y.toFixed(places))}`;
    }
    case 'color':
      return (value as string).slice(1);
    case 'toggle':
      return value ? '1' : '0';
    case 'select':
      return value as string;
  }
}

function parse(control: ValueControl, text: string): Value | undefined {
  switch (control.kind) {
    case 'slider':
      return text.trim() === '' ? undefined : normalize(control, Number(text));
    case 'vector2': {
      const parts = text.split(',');
      return parts.length === 2 && parts.every((part) => part.trim() !== '')
        ? normalize(control, parts.map(Number))
        : undefined;
    }
    case 'color':
      return normalize(control, `#${text}`);
    case 'toggle':
      return text === '1' ? true : text === '0' ? false : undefined;
    case 'select':
      return normalize(control, text);
  }
}

function base<S extends Schema>(params: Params<S>, preset: string | null): AnyValues {
  return (preset !== null && Object.hasOwn(params.presets, preset)
    ? params.presets[preset]
    : params.defaults) as AnyValues;
}

export function encode<S extends Schema>(
  params: Params<S>,
  values: Values<S>,
  preset?: string,
): URLSearchParams {
  const search = new URLSearchParams();
  const known = preset !== undefined && Object.hasOwn(params.presets, preset) ? preset : null;
  if (known) search.set(PRESET_KEY, known);

  const from = base(params, known);
  const current = values as AnyValues;
  for (const [key, control] of params.controls) {
    if (control.kind === 'button') continue;
    if (!sameValue(current[key], from[key])) search.set(key, format(control, current[key]));
  }
  return search;
}

export function decode<S extends Schema>(
  params: Params<S>,
  search: URLSearchParams,
): { values: Values<S>; preset: string | undefined } {
  const requested = search.get(PRESET_KEY);
  const preset = requested !== null && Object.hasOwn(params.presets, requested) ? requested : undefined;

  const values: Record<string, Value> = { ...base(params, preset ?? null) };
  for (const [key, control] of params.controls) {
    if (control.kind === 'button') continue;
    const text = search.get(key);
    if (text === null) continue;
    const value = parse(control, text);
    if (value !== undefined) values[key] = value;
  }
  return { values: values as Values<S>, preset };
}
