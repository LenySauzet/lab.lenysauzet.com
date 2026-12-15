import { createParamStore, defineParams, slider } from '@lab/kit';
import { act } from 'react';
import { describe, expect, it } from 'vitest';

import { defineComponent, type ComponentProps } from '.';

const params = defineParams({ count: slider({ min: 0, max: 10, step: 1, default: 3 }) });
type Schema = (typeof params)['schema'];

function Probe({ values, surface }: ComponentProps<Schema>) {
  return <output data-surface={surface.id}>{values.count}</output>;
}

describe('defineComponent', () => {
  it('renders into the surface it is handed, follows the values and leaves when disposed', async () => {
    const root = document.createElement('div');
    root.id = 'stage';
    const store = createParamStore(params);
    const view = defineComponent<Schema>(Probe);

    let mounted: ReturnType<typeof view> | undefined;
    await act(async () => {
      mounted = view({
        root,
        params: store,
        size: { width: 1, height: 1, dpr: 1 },
        pointer: { at: undefined },
        signal: new AbortController().signal,
      });
    });
    expect(view.surface).toBe('dom');
    expect(root.querySelector('output')?.textContent).toBe('3');
    expect(root.querySelector('output')?.dataset.surface).toBe('stage');

    await act(async () => store.set({ count: 7 }));
    expect(root.querySelector('output')?.textContent).toBe('7');

    await act(async () => {
      (await mounted)?.dispose?.();
      await Promise.resolve();
    });
    expect(root.childElementCount).toBe(0);
  });
});
