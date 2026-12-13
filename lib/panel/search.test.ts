import { group, slider, toggle } from '@lab/kit';
import { describe, expect, it } from 'vitest';

import { searchSchema } from './search';

const schema = {
  light: group({ tint: slider({ min: 0, max: 1, default: 0 }), glow: slider({ min: 0, max: 2, default: 1, label: 'Éclat' }) }),
  lens: group({ blur: slider({ min: 0, max: 1, default: 0.5, description: 'The depth of field.' }) }),
  parallax: toggle({ default: true }),
};

describe('searchSchema', () => {
  it('leaves the schema whole for an empty query', () => {
    expect(searchSchema(schema, '  ')).toBe(schema);
  });

  it('keeps a group with only its matching controls', () => {
    const found = searchSchema(schema, 'tint');
    expect(Object.keys(found)).toEqual(['light']);
    expect(found.light.kind === 'group' && Object.keys(found.light.params)).toEqual(['tint']);
  });

  it('keeps a whole group when its own name matches', () => {
    const found = searchSchema(schema, 'LENS');
    expect(found.lens).toBe(schema.lens);
  });

  it('matches labels without accents and descriptions', () => {
    expect(Object.keys(searchSchema(schema, 'eclat'))).toEqual(['light']);
    expect(Object.keys(searchSchema(schema, 'depth'))).toEqual(['lens']);
  });

  it('keeps loose controls and drops what does not match', () => {
    expect(Object.keys(searchSchema(schema, 'parall'))).toEqual(['parallax']);
    expect(searchSchema(schema, 'nothing')).toEqual({});
  });
});
