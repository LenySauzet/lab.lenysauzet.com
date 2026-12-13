import { matchPreset, normalize, sameValue, type AnyValues, type Params, type Value } from '@lab/kit';

export interface Look {
  id: string;
  name: string;
  values: AnyValues;
}

export const DEFAULT_PRESET = 'Default';

export const sameValues = (a: AnyValues, b: AnyValues) => Object.keys(a).every((key) => sameValue(a[key], b[key]));

export const presetOf = (params: Params, values: AnyValues) =>
  sameValues(params.defaults as AnyValues, values) ? DEFAULT_PRESET : matchPreset(params, values);

export const savedKey = (slug: string) => `lab:presets:${slug}`;

export function parseSaved(params: Params, text: string | null): Look[] {
  if (!text) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  const looks: Look[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const { id, name, values: stored } = entry as Record<string, unknown>;
    if (typeof id !== 'string' || typeof name !== 'string' || !stored || typeof stored !== 'object') continue;
    const values: Record<string, Value> = { ...(params.defaults as AnyValues) };
    for (const [key, control] of params.controls) {
      if (control.kind === 'button') continue;
      const value = normalize(control, (stored as Record<string, unknown>)[key]);
      if (value !== undefined) values[key] = value;
    }
    looks.push({ id, name, values });
  }
  return looks;
}

export function nextName(taken: Iterable<string>) {
  const names = new Set(taken);
  let index = 1;
  while (names.has(`Look ${index}`)) index += 1;
  return `Look ${index}`;
}
