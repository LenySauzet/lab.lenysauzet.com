import { defineDemo, type Step } from '@lab/kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { play, within, type Cursor, type PlayOptions } from './play';

const STAGE = { left: 0, top: 0, right: 400, bottom: 300, width: 400, height: 300, x: 0, y: 0 };

const surfaceWith = (html: string) => {
  const root = document.createElement('div');
  root.getBoundingClientRect = () => ({ ...STAGE, toJSON: () => STAGE });
  root.innerHTML = html;
  document.body.append(root);
  return root;
};

const playing = (root: HTMLElement, steps: readonly Step[], pick: () => Element | null, options: Partial<PlayOptions> = {}) => {
  const drawn: Cursor[] = [];
  const controller = new AbortController();
  const done = play(defineDemo({ steps }), {
    root,
    draw: (cursor) => drawn.push(cursor),
    signal: controller.signal,
    pick,
    ...options,
  });
  return { done, drawn, controller };
};

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('play', () => {
  it('travels to a button found by its name, presses it and clicks it once', async () => {
    const root = surfaceWith('<button>Subscribe</button>');
    const button = root.querySelector('button')!;
    const seen: string[] = [];
    for (const type of ['pointerdown', 'pointerup', 'click']) button.addEventListener(type, () => seen.push(type));
    const { done, drawn } = playing(root, [{ click: { role: 'button', name: 'Subscribe' } }], () => button);
    await vi.advanceTimersByTimeAsync(3000);
    await done;
    expect(seen).toEqual(['pointerdown', 'pointerup', 'click']);
    expect(document.activeElement).not.toBe(button);
    expect(drawn.some((cursor) => cursor.pressed && cursor.shape === 'pointer')).toBe(true);
  });

  it('types into the focused field as input a framework hears', async () => {
    const root = surfaceWith('<input aria-label="Email" />');
    const input = root.querySelector('input')!;
    const heard: string[] = [];
    input.addEventListener('input', () => heard.push(input.value));
    const { done } = playing(root, [{ click: { role: 'textbox', name: 'Email' } }, { type: 'hi' }], () => input);
    await vi.advanceTimersByTimeAsync(4000);
    await done;
    expect(heard).toEqual(['h', 'hi']);
  });

  it('waits for a full field to make room before typing on', async () => {
    const root = surfaceWith('<input aria-label="Code" maxlength="2" value="12" />');
    const input = root.querySelector('input')!;
    const heard: string[] = [];
    input.addEventListener('input', () => heard.push(input.value));
    setTimeout(() => (input.value = ''), 1500);
    const { done } = playing(root, [{ click: { role: 'textbox', name: 'Code' } }, { type: '48' }], () => input);
    await vi.advanceTimersByTimeAsync(5000);
    await done;
    expect(heard).toEqual(['4', '48']);
  });

  it('drags without clicking, so a drag never reads as a press', async () => {
    const root = surfaceWith('<div role="button" aria-label="Ball" style="cursor: grab"></div>');
    const ball = root.firstElementChild!;
    const seen: string[] = [];
    for (const type of ['pointerdown', 'pointerup', 'click']) ball.addEventListener(type, () => seen.push(type));
    const { done, drawn } = playing(root, [{ drag: { role: 'button', name: 'Ball' }, to: { x: 0.9, y: 0.5 } }], () => ball);
    await vi.advanceTimersByTimeAsync(5000);
    await done;
    expect(seen).toEqual(['pointerdown', 'pointerup']);
    expect(drawn.some((cursor) => cursor.shape === 'closed')).toBe(true);
  });

  it('drags by an offset from where it took hold', async () => {
    const root = surfaceWith('<div role="button" aria-label="Handle"></div>');
    const handle = root.firstElementChild!;
    const moves: number[] = [];
    handle.addEventListener('pointerup', (event) => moves.push((event as PointerEvent).clientX));
    const { done } = playing(root, [{ drag: { role: 'button', name: 'Handle' }, to: { dx: 120, dy: 0 } }], () => handle);
    await vi.advanceTimersByTimeAsync(5000);
    await done;
    expect(moves).toEqual([120]);
  });

  it('keeps a drag inside the stage, short of its edge', async () => {
    const root = surfaceWith('<div role="button" aria-label="Ball"></div>');
    const ball = root.firstElementChild!;
    const ends: number[] = [];
    ball.addEventListener('pointerup', (event) => ends.push((event as PointerEvent).clientX));
    const { done } = playing(root, [{ drag: { role: 'button', name: 'Ball' }, to: { dx: 1000, dy: 0 } }], () => ball);
    await vi.advanceTimersByTimeAsync(5000);
    await done;
    expect(ends).toEqual([376]);
  });

  it('counts its laps and walks back home between them', async () => {
    const root = surfaceWith('<div></div>');
    const laps: number[] = [];
    const { drawn, controller, done } = playing(root, [{ move: { x: 0.1, y: 0.1 } }], () => null, {
      loop: true,
      onLap: (lap) => laps.push(lap),
    });
    await vi.advanceTimersByTimeAsync(7000);
    controller.abort();
    await done;
    expect(laps.slice(0, 3)).toEqual([1, 2, 3]);
    const arrived = drawn.findIndex(({ at }) => at.x === 40 && at.y === 30);
    expect(drawn.slice(arrived).some(({ at }) => at.x === 256 && at.y === 240)).toBe(true);
  });

  it('lets go of what it holds when it is stopped halfway', async () => {
    const root = surfaceWith('<div role="button" aria-label="Ball"></div>');
    const ball = root.firstElementChild!;
    const seen: string[] = [];
    for (const type of ['pointerdown', 'pointerup']) ball.addEventListener(type, () => seen.push(type));
    const { done, controller } = playing(root, [{ drag: { role: 'button', name: 'Ball' }, to: { x: 0.9, y: 0.5 } }], () => ball);
    await vi.advanceTimersByTimeAsync(1600);
    controller.abort();
    await done;
    expect(seen).toEqual(['pointerdown', 'pointerup']);
  });

  it('counts only the time the page is shown while it looks for a target', async () => {
    const root = surfaceWith('');
    const native = globalThis.requestAnimationFrame;
    const shownAt = performance.now() + 5000;
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((callback) =>
      performance.now() < shownAt
        ? window.setTimeout(() => callback(performance.now()), shownAt - performance.now())
        : native(callback),
    );
    setTimeout(() => root.append(Object.assign(document.createElement('button'), { textContent: 'Subscribe' })), 5100);
    const { done } = playing(root, [{ click: { role: 'button', name: 'Subscribe' } }], () => root.firstElementChild);
    await vi.advanceTimersByTimeAsync(8000);
    await expect(done).resolves.toBeUndefined();
  });

  it('follows a target that moves while it travels to it', async () => {
    const root = surfaceWith('<button>Subscribe</button>');
    const button = root.querySelector('button')!;
    let left = 40;
    button.getBoundingClientRect = () => DOMRect.fromRect({ x: left, y: 40, width: 40, height: 20 });
    setTimeout(() => (left = 300), 100);
    const pressedAt: number[] = [];
    button.addEventListener('pointerdown', (event) => pressedAt.push(event.clientX));
    const { done } = playing(root, [{ click: { role: 'button', name: 'Subscribe' } }], () => button);
    await vi.advanceTimersByTimeAsync(3000);
    await done;
    expect(pressedAt).toEqual([320]);
  });

  it('names what it could not find', async () => {
    const root = surfaceWith('<button>Cancel</button>');
    const { done } = playing(root, [{ click: { role: 'button', name: 'Subscribe' } }], () => null);
    const failed = expect(done).rejects.toThrow('The demo found no button "Subscribe"');
    await vi.advanceTimersByTimeAsync(3000);
    await failed;
  });
});

describe('within', () => {
  it('keeps a value a margin inside its range, and centres it in a range too small for the margin', () => {
    expect(within(-50, 0, 400)).toBe(24);
    expect(within(200, 0, 400)).toBe(200);
    expect(within(900, 0, 400)).toBe(376);
    expect(within(5, 0, 20)).toBe(10);
  });
});
