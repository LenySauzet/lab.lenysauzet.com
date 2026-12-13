import type { Schema } from '@lab/kit';

import { labelOf } from './controls';

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const hits = (query: string, key: string, named: { label?: string; description?: string }) =>
  [labelOf(key, named), key, named.description ?? ''].some((text) => fold(text).includes(query));

export function searchSchema(schema: Schema, query: string): Schema {
  const wanted = fold(query.trim());
  if (!wanted) return schema;
  const found: Record<string, Schema[string]> = {};
  for (const [key, entry] of Object.entries(schema)) {
    if (entry.kind !== 'group') {
      if (hits(wanted, key, entry)) found[key] = entry;
      continue;
    }
    if (hits(wanted, key, entry)) {
      found[key] = entry;
      continue;
    }
    const params = searchSchema(entry.params, wanted);
    if (Object.keys(params).length) found[key] = { ...entry, params };
  }
  return found;
}
