import { describe, expect, it } from 'vitest';

import { pointAt, readyAt, type Layer } from './thumbnail-layers';

describe('pointAt', () => {
  it('stacks the pointed entry over the last ready one, until it is ready itself', () => {
    const shown: Layer<string>[] = [{ entry: 'a', ready: true }];
    expect(pointAt(shown, 'b')).toEqual([
      { entry: 'a', ready: true },
      { entry: 'b', ready: false },
    ]);
  });

  it('keeps a revisited entry ready and leaves the same entry alone', () => {
    const shown: Layer<string>[] = [
      { entry: 'a', ready: true },
      { entry: 'b', ready: true },
    ];
    expect(pointAt(shown, 'a')).toEqual([
      { entry: 'b', ready: true },
      { entry: 'a', ready: true },
    ]);
    expect(pointAt(shown, 'b')).toBe(shown);
  });

  it('empties at once when the pointer leaves before anything is ready, or keeps the frame for its fade', () => {
    expect(pointAt([{ entry: 'a', ready: false }], undefined)).toEqual([]);
    const shown: Layer<string>[] = [{ entry: 'a', ready: true }];
    expect(pointAt(shown, undefined)).toBe(shown);
  });
});

describe('readyAt', () => {
  it('drops what lay under the entry that became ready', () => {
    const stack: Layer<string>[] = [
      { entry: 'a', ready: true },
      { entry: 'b', ready: false },
    ];
    expect(readyAt(stack, 'b')).toEqual([{ entry: 'b', ready: true }]);
    expect(readyAt(stack, 'c')).toBe(stack);
  });
});
