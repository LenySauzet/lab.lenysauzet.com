import { defineParams, color, select, slider } from '@lab/kit';
import { describe, expect, it } from 'vitest';

import type { Entry } from '@/lib/experiments/types';

import { described } from './fixture';
import { experimentMarkdown, llmsText } from './markdown';

const { controls } = defineParams({
  tint: color({ default: '#c8661c', description: 'The colour of the light.' }),
  glow: slider({ min: 0, max: 2, step: 0.1, default: 1 }),
  mode: select({ options: ['a', 'b'], default: 'a' }),
});

describe('experimentMarkdown', () => {
  const text = experimentMarkdown(
    described('orb', { credits: [{ label: 'After Luis', href: 'https://webgpu.toys/' }] }),
    controls,
  );

  it('carries what the page shows only once the scene has run: every control, its range, default and use', () => {
    expect(text).toContain('- **Tint** (color, default #C8661C): The colour of the light.');
    expect(text).toContain('- **Glow** (number, 0 to 2, default 1.0)');
    expect(text).toContain("- **Mode** ('a' | 'b', default a)");
  });

  it('names the author, the live address and the source', () => {
    expect(text).toContain('- Author: [Lény Sauzet](https://lenysauzet.com)');
    expect(text).toContain('- Live: https://lab.lenysauzet.com/orb');
    expect(text).toContain('- [View the source](https://github.com/LenySauzet/lab.lenysauzet.com/tree/main/experiments/orb)');
    expect(text).toContain('- [After Luis](https://webgpu.toys/)');
  });

  it('leaves out a section with nothing in it', () => {
    expect(experimentMarkdown(described('orb'), new Map())).not.toMatch(/## (Controls|Credits)/);
  });
});

describe('llmsText', () => {
  const entry = (slug: string, collection: 'shaders' | 'simulation') => described(slug, { title: slug, collection }) as Entry;

  it('lists each experiment under its collection, linking its Markdown', () => {
    const text = llmsText([entry('orb', 'shaders'), entry('fluid', 'simulation')]);
    expect(text).toMatch(/## Shaders\n\n- \[orb\]\(https:\/\/lab\.lenysauzet\.com\/orb\/index\.md\): An amber sphere\./);
    expect(text.indexOf('## Shaders')).toBeLessThan(text.indexOf('## Simulation'));
  });
});
