import { normalize, type AnyValues, type Params, type Value } from '@lab/kit';

export type Saved = Readonly<Record<string, AnyValues>>;

export const savedKey = (slug: string) => `lab:presets:${slug}`;

export function parseSaved(params: Params, text: string | null): Saved {
  if (!text) return {};
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return {};
  }
  if (!raw || typeof raw !== 'object') return {};
  const saved: Record<string, AnyValues> = {};
  for (const [name, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== 'object') continue;
    const values: Record<string, Value> = { ...(params.defaults as AnyValues) };
    for (const [key, control] of params.controls) {
      if (control.kind === 'button') continue;
      const value = normalize(control, (entry as Record<string, unknown>)[key]);
      if (value !== undefined) values[key] = value;
    }
    saved[name] = values;
  }
  return saved;
}

export function nextName(taken: Iterable<string>) {
  const names = new Set(taken);
  let index = 1;
  while (names.has(`Look ${index}`)) index += 1;
  return `Look ${index}`;
}
