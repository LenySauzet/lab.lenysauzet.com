import { describe, expect, it } from 'vitest';

import { shapeFor } from './shape';

describe('shapeFor', () => {
  it('takes the cursor the page asks for', () => {
    expect(shapeFor('pointer', null, false)).toBe('pointer');
    expect(shapeFor('text', null, false)).toBe('text');
    expect(shapeFor('grab', null, false)).toBe('open');
  });

  it('closes the hand while it holds something', () => {
    expect(shapeFor('grab', null, true)).toBe('closed');
    expect(shapeFor('grabbing', null, false)).toBe('closed');
  });

  it("falls back on the element's role where the page leaves the cursor to the browser", () => {
    expect(shapeFor('default', 'button', false)).toBe('pointer');
    expect(shapeFor('auto', 'textbox', false)).toBe('text');
    expect(shapeFor('auto', 'generic', false)).toBe('arrow');
    expect(shapeFor('auto', null, false)).toBe('arrow');
  });
});
