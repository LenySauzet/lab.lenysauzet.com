import { isOffset, isSpot, type Demo, type Offset, type Place, type Spot, type Step } from '@lab/kit';
import { getRole } from 'dom-accessibility-api';

import { shapeFor, type Shape } from './shape';
import { describeTarget, findTarget } from './target';
import { along, travelTime } from './travel';

export interface Cursor {
  at: Spot;
  shape: Shape;
  pressed: boolean;
}

export interface PlayOptions {
  root: HTMLElement;
  draw: (cursor: Cursor) => void;
  signal: AbortSignal;
  loop?: boolean;
  onLap?: (lap: number) => void;
  pick?: (spot: Spot) => Element | null;
}

const HOME = { x: 0.64, y: 0.8 };
const MARGIN = 24;
const FIND = 2000;
const ROOM = 5000;
const SETTLE = 120;
const REST = 700;
const HOLD = 90;
const DRAG = 1.5;
const KEY = 70;
const TYPED_INTO = 'input, textarea, [contenteditable]';

const aborted = (signal: AbortSignal) =>
  new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));

function roleAround(element: Element, root: Element) {
  for (let node: Element | null = element; node && node !== root.parentElement; node = node.parentElement) {
    const role = getRole(node);
    if (role && role !== 'generic' && role !== 'presentation' && role !== 'none') return role;
  }
  return null;
}

export const within = (value: number, start: number, end: number) =>
  end - start < 2 * MARGIN ? (start + end) / 2 : Math.min(end - MARGIN, Math.max(start + MARGIN, value));

export async function play(
  { steps }: Demo,
  {
    root,
    draw,
    signal,
    loop = false,
    onLap,
    pick = (spot) => document.elementsFromPoint(spot.x, spot.y).find((element) => root.contains(element)) ?? null,
  }: PlayOptions,
) {
  const stop = aborted(signal);
  stop.catch(() => undefined);
  const race = <T>(promise: Promise<T>) => Promise.race([promise, stop]);

  const frame = () => race(new Promise<number>((resolve) => requestAnimationFrame(resolve)));
  const sleep = (ms: number) => race(new Promise<void>((resolve) => setTimeout(resolve, ms)));

  const spotOf = ({ x, y }: Spot): Spot => {
    const box = root.getBoundingClientRect();
    return { x: box.left + box.width * x, y: box.top + box.height * y };
  };

  let at = spotOf(HOME);
  let pressed = false;
  let held: Element | undefined;
  let over: Element | undefined;

  const pointer = (type: string, target: Element, buttons: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: !type.endsWith('enter') && !type.endsWith('leave'),
        cancelable: true,
        composed: true,
        clientX: at.x,
        clientY: at.y,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        button: type.endsWith('down') || type.endsWith('up') ? 0 : -1,
        buttons,
      }),
    );
  const mouse = (type: string, target: Element, buttons: number) =>
    target.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        clientX: at.x,
        clientY: at.y,
        button: 0,
        buttons,
        detail: 1,
      }),
    );

  const render = () => {
    const under = held ?? pick(at);
    const shape = under ? shapeFor(getComputedStyle(under).cursor, roleAround(under, root), pressed) : 'arrow';
    draw({ at, shape, pressed });
  };

  const hover = () => {
    const under = held ?? pick(at) ?? undefined;
    const buttons = pressed ? 1 : 0;
    if (under !== over) {
      if (over) {
        pointer('pointerout', over, buttons);
        pointer('pointerleave', over, buttons);
        mouse('mouseout', over, buttons);
      }
      if (under) {
        pointer('pointerover', under, buttons);
        pointer('pointerenter', under, buttons);
        mouse('mouseover', under, buttons);
      }
      over = under;
    }
    if (under) {
      pointer('pointermove', under, buttons);
      mouse('mousemove', under, buttons);
    }
  };

  const inside = ({ x, y }: Spot): Spot => {
    const box = root.getBoundingClientRect();
    return { x: within(x, box.left, box.right), y: within(y, box.top, box.bottom) };
  };

  const find = async (place: Place | Offset) => {
    if (isOffset(place)) return inside({ x: at.x + place.dx, y: at.y + place.dy });
    if (isSpot(place)) return inside(spotOf(place));
    const until = performance.now() + FIND;
    for (;;) {
      const element = findTarget(root, place);
      if (element) {
        const box = element.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      }
      if (performance.now() > until) throw new Error(`The demo found no ${describeTarget(place)}`);
      await frame();
    }
  };

  const travel = async (to: Spot, slower = 1) => {
    const from = at;
    const duration = travelTime(from, to) * slower;
    const start = await frame();
    for (let now = start; now - start < duration; now = await frame()) {
      at = along(from, to, (now - start) / duration);
      hover();
      render();
    }
    at = to;
    hover();
    render();
  };

  const press = async () => {
    const target = pick(at);
    if (!target) return;
    pressed = true;
    held = target;
    pointer('pointerdown', target, 1);
    mouse('mousedown', target, 1);
    (target.closest(TYPED_INTO) as HTMLElement | null)?.focus();
    render();
    await sleep(HOLD);
  };

  const release = (click: boolean) => {
    const target = held;
    pressed = false;
    held = undefined;
    if (!target) return;
    pointer('pointerup', target, 0);
    mouse('mouseup', target, 0);
    const under = pick(at);
    if (click && under && (under === target || target.contains(under))) mouse('click', target, 0);
    render();
  };

  const room = async (field: Element | null) => {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
    const full = () => field.disabled || (field.maxLength > 0 && field.value.length >= field.maxLength);
    const until = performance.now() + ROOM;
    while (full() && performance.now() < until) await frame();
  };

  const type = async (text: string) => {
    for (const [index, character] of [...text].entries()) {
      const field = document.activeElement;
      await room(field);
      const key = { key: character, bubbles: true, cancelable: true, composed: true };
      field?.dispatchEvent(new KeyboardEvent('keydown', key));
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        const prototype = field instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
        Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(field, field.value + character);
        field.dispatchEvent(new InputEvent('input', { bubbles: true, data: character, inputType: 'insertText' }));
      }
      field?.dispatchEvent(new KeyboardEvent('keyup', key));
      await sleep(KEY + ((index * 37) % 50));
    }
  };

  const run = async (step: Step) => {
    if ('wait' in step) return sleep(step.wait);
    if ('type' in step) return type(step.type);
    if ('move' in step) return travel(await find(step.move));
    if ('click' in step) {
      await travel(await find(step.click));
      await sleep(SETTLE);
      await press();
      release(true);
      return sleep(SETTLE);
    }
    await travel(await find(step.drag));
    await sleep(SETTLE);
    await press();
    await travel(await find(step.to), DRAG);
    await sleep(SETTLE);
    release(false);
    return sleep(SETTLE);
  };

  render();
  try {
    for (let lap = 1; ; lap++) {
      onLap?.(lap);
      if (loop) await sleep(REST);
      for (const step of steps) await run(step);
      if (!loop) break;
      await travel(spotOf(HOME));
      await sleep(SETTLE);
    }
  } catch (error) {
    if (!signal.aborted) throw error;
  } finally {
    if (pressed) release(false);
  }
}
