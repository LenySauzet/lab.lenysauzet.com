import { defineDemo } from '@lab/kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { play, type Cursor } from './play';

const surfaceWith = (html: string) => {
  const root = document.createElement('div');
  root.innerHTML = html;
  document.body.append(root);
  return root;
};

const playing = (root: HTMLElement, steps: Parameters<typeof defineDemo>[0], pick: () => Element | null) => {
  const drawn: Cursor[] = [];
  const controller = new AbortController();
  const done = play(defineDemo(steps), { root, draw: (cursor) => drawn.push(cursor), signal: controller.signal, pick });
  return { done, drawn, controller };
};

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] }));
afterEach(() => {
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

  it('lets go of what it holds when it is stopped halfway', async () => {
    const root = surfaceWith('<div role="button" aria-label="Ball"></div>');
    const ball = root.firstElementChild!;
    const seen: string[] = [];
    for (const type of ['pointerdown', 'pointerup']) ball.addEventListener(type, () => seen.push(type));
    const { done, controller } = playing(root, [{ drag: { role: 'button', name: 'Ball' }, to: { x: 0.9, y: 0.5 } }], () => ball);
    await vi.advanceTimersByTimeAsync(800);
    controller.abort();
    await done;
    expect(seen).toEqual(['pointerdown', 'pointerup']);
  });

  it('names what it could not find', async () => {
    const root = surfaceWith('<button>Cancel</button>');
    const { done } = playing(root, [{ click: { role: 'button', name: 'Subscribe' } }], () => null);
    const failed = expect(done).rejects.toThrow('The demo found no button "Subscribe"');
    await vi.advanceTimersByTimeAsync(3000);
    await failed;
  });
});
