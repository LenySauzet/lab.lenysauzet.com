'use client';

import { ColorPickerIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion, useSpring, useTransform } from 'motion/react';
import { Popover } from 'radix-ui';
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { FOLLOW_SPRING } from '@/lib/motion';
import { hexOf, hsvFor, hsvOf, nudgeHsv, nudgeHue, parseHex, type Hsv } from '@/lib/panel/color';
import { clamp, cn } from '@/lib/utils';

import { FIELD, ROW, VALUE } from './row';

declare global {
  interface Window {
    EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
  }
}

const THUMB =
  'pointer-events-none absolute size-3.5 -translate-1/2 rounded-full shadow-[0_0_0_2px_white,0_1px_4px_rgb(0_0_0/0.4)]';
const PAD =
  'relative cursor-grab touch-none outline-none data-dragging:cursor-grabbing focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground/40';
const LIVE_HEX = /^#?[0-9a-f]{6}$/i;

const canPick = () => !!window.EyeDropper;
const never = () => () => {};

interface ColorPickerProps {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const pointer = useRef(false);
  const picking = useRef(false);
  return (
    <Popover.Root>
      <Popover.Trigger
        data-row
        onPointerDown={() => (pointer.current = true)}
        onKeyDown={() => (pointer.current = false)}
        className="group/choice block w-full rounded-md text-left outline-none"
      >
        <span
          className={cn(
            ROW,
            'group-active/choice:scale-[0.98] group-focus-visible/choice:ring-1 group-focus-visible/choice:ring-foreground/30 group-data-[state=open]/choice:bg-foreground/[0.06]',
          )}
        >
          {label}
          <span className="flex items-center gap-2">
            <span className={VALUE}>{value.toUpperCase()}</span>
            <span
              aria-hidden
              className="size-3.5 rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
              style={{ background: value }}
            />
          </span>
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-panel-popup
          side="left"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          onCloseAutoFocus={(event) => pointer.current && event.preventDefault()}
          onInteractOutside={(event) => picking.current && event.preventDefault()}
          onEscapeKeyDown={(event) => picking.current && event.preventDefault()}
          className="glass-surface z-50 flex w-56 origin-(--radix-popover-content-transform-origin) flex-col gap-3 rounded-lg p-3 text-xs text-muted-foreground shadow-[0_12px_32px_-16px_rgb(0_0_0/0.5)] outline-none duration-100 data-[state=closed]:duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none"
        >
          <Picker value={value} onChange={onChange} onPicking={(on) => (picking.current = on)} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Picker({ value, onChange, onPicking }: Omit<ColorPickerProps, 'label'> & { onPicking: (on: boolean) => void }) {
  const [hsv, setHsv] = useState(() => hsvOf(parseHex(value) ?? '#000000'));
  const shown = hsvFor(value, hsv);
  if (shown !== hsv) setHsv(shown);

  const pick = (next: Hsv) => {
    setHsv(next);
    onChange(hexOf(next));
  };

  return (
    <>
      <Plane hsv={shown} onChange={pick} />
      <Hue hsv={shown} onChange={pick} />
      <div className="flex items-center gap-1.5">
        <HexField value={value} onChange={onChange} />
        <Dropper onPick={onChange} onPicking={onPicking} />
      </div>
    </>
  );
}

function useFollow(target: number) {
  const still = usePrefersReducedMotion();
  const at = useSpring(target, FOLLOW_SPRING);
  useEffect(() => {
    if (still) at.jump(target);
    else at.set(target);
  }, [at, still, target]);
  return at;
}

function usePad(onMove: (x: number, y: number) => void) {
  const [dragging, setDragging] = useState(false);
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onMove(clamp((event.clientX - box.left) / box.width, 0, 1), clamp((event.clientY - box.top) / box.height, 0, 1));
  };
  const release = () => setDragging(false);
  return {
    'data-dragging': dragging || undefined,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      move(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => dragging && move(event),
    onPointerUp: release,
    onPointerCancel: release,
  };
}

const toPercent = (fraction: number) => `${fraction * 100}%`;

function Plane({ hsv, onChange }: { hsv: Hsv; onChange: (hsv: Hsv) => void }) {
  const s = useFollow(hsv.s);
  const v = useFollow(hsv.v);
  const left = useTransform(s, toPercent);
  const top = useTransform(v, (at) => `${(1 - at) * 100}%`);
  const pad = usePad((x, y) => onChange({ ...hsv, s: x, v: 1 - y }));

  const key = (event: KeyboardEvent) => {
    const next = nudgeHsv(hsv, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    onChange(next);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsv.s * 100)}
      aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
      onKeyDown={key}
      {...pad}
      className={cn(PAD, 'h-32 rounded-md')}
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hsv.h} 100% 50%)`,
      }}
    >
      <motion.span aria-hidden className={THUMB} style={{ left, top, background: hexOf(hsv) }} />
    </div>
  );
}

function Hue({ hsv, onChange }: { hsv: Hsv; onChange: (hsv: Hsv) => void }) {
  const h = useFollow(hsv.h / 360);
  const left = useTransform(h, toPercent);
  const pad = usePad((x) => onChange({ ...hsv, h: x * 360 }));

  const key = (event: KeyboardEvent) => {
    const next = nudgeHue(hsv.h, event.key, event.shiftKey);
    if (next === undefined) return;
    event.preventDefault();
    onChange({ ...hsv, h: next });
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Hue"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(hsv.h)}
      onKeyDown={key}
      {...pad}
      className={cn(PAD, 'h-2.5 rounded-full')}
      style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
    >
      <motion.span aria-hidden className={cn(THUMB, 'top-1/2')} style={{ left, background: `hsl(${hsv.h} 100% 50%)` }} />
    </div>
  );
}

function HexField({ value, onChange }: Omit<ColorPickerProps, 'label'>) {
  const [draft, setDraft] = useState<string>();
  const before = useRef(value);

  const commit = () => {
    const color = draft === undefined ? undefined : parseHex(draft);
    if (color) onChange(color);
    setDraft(undefined);
  };

  return (
    <input
      aria-label="Hex"
      spellCheck={false}
      autoComplete="off"
      maxLength={7}
      value={draft ?? value.toUpperCase()}
      onFocus={() => (before.current = value)}
      onChange={(event) => {
        setDraft(event.target.value);
        if (LIVE_HEX.test(event.target.value)) onChange(parseHex(event.target.value)!);
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit();
        if (event.key !== 'Escape' || draft === undefined) return;
        onChange(before.current);
        setDraft(undefined);
      }}
      className={cn(FIELD, 'flex-1 font-code tabular-nums uppercase')}
    />
  );
}

function Dropper({ onPick, onPicking }: { onPick: (value: string) => void; onPicking: (on: boolean) => void }) {
  const supported = useSyncExternalStore(never, canPick, () => false);
  if (!supported) return null;

  const pick = () => {
    onPicking(true);
    new window.EyeDropper!()
      .open()
      .then(
        ({ sRGBHex }) => onPick(parseHex(sRGBHex) ?? sRGBHex),
        () => undefined,
      )
      .finally(() => onPicking(false));
  };

  return (
    <button
      type="button"
      aria-label="Pick a colour from the screen"
      onClick={pick}
      className="grid size-8 shrink-0 place-items-center rounded-md text-subtle-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-foreground/30 active:scale-90"
    >
      <HugeiconsIcon icon={ColorPickerIcon} size={15} />
    </button>
  );
}
