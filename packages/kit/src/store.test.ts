import { describe, expect, it, vi } from 'vitest';

import { fixture } from './fixture';
import { createParamStore } from './store';

describe('createParamStore', () => {
  it('normalises what it is given and tells only the listeners of what changed', () => {
    const store = createParamStore(fixture);
    const onCount = vi.fn();
    const onGlow = vi.fn();
    const onAny = vi.fn();
    store.on('count', onCount);
    store.on('glow', onGlow);
    store.subscribe(onAny);

    store.set({ count: 999 });
    expect(store.get('count')).toBe(100);
    expect(onCount).toHaveBeenCalledWith(100);
    expect(onGlow).not.toHaveBeenCalled();
    expect(onAny).toHaveBeenCalledTimes(1);
  });

  it('stays silent when nothing changes', () => {
    const store = createParamStore(fixture);
    const onAny = vi.fn();
    store.subscribe(onAny);
    store.set({ count: 50, shape: 'cube' as never });
    store.reset();
    expect(onAny).not.toHaveBeenCalled();
  });

  it('applies a preset and resets to the defaults', () => {
    const store = createParamStore(fixture);
    store.applyPreset('Spire');
    expect(store.get()).toEqual(fixture.presets.Spire);
    store.applyPreset('missing');
    expect(store.get()).toEqual(fixture.presets.Spire);
    store.reset();
    expect(store.get()).toEqual(fixture.defaults);
  });

  it('types each key with its own value', () => {
    const store = createParamStore(fixture);
    const count: number = store.get('count');
    // @ts-expect-error a slider holds a number
    store.set({ count: 'many' });
    // @ts-expect-error a select holds one of its options
    store.set({ shape: 'cube' });
    // @ts-expect-error an action holds no value
    store.get('burst');
    expect(count).toBe(50);
  });

  it('fires an action without storing a value, and unsubscribes', () => {
    const store = createParamStore(fixture);
    const onBurst = vi.fn();
    const off = store.on('burst', onBurst);
    store.trigger('burst');
    off();
    store.trigger('burst');
    expect(onBurst).toHaveBeenCalledTimes(1);
    expect(store.get()).not.toHaveProperty('burst');
  });
});
