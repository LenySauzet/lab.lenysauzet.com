'use client';

import { ColorPickerIcon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useColorFormat } from '@/hooks/use-color-format';
import { useLoupe } from '@/hooks/use-loupe';
import { useStage } from '@/hooks/use-stage';
import { cssOf, hsvaOf } from '@/lib/panel/color';
import { cardAt, LOUPE_CELLS, pixelAt } from '@/lib/stage/loupe';

const CENTER = Math.floor(LOUPE_CELLS / 2);
const CELL = 10;
const SIDE = LOUPE_CELLS * CELL;
const ICON = ColorPickerIcon.map(([, { d }]) => String(d)).join(' ');
const CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON}" stroke="white" stroke-width="3.5"/><path d="${ICON}" stroke="black" stroke-width="1.5"/></svg>`,
)}") 3 21, crosshair`;
const GRID = `linear-gradient(to right, rgb(0 0 0 / 0.1) 1px, transparent 1px) -1px 0 / ${CELL}px ${CELL}px, linear-gradient(to bottom, rgb(0 0 0 / 0.1) 1px, transparent 1px) 0 -1px / ${CELL}px ${CELL}px`;

function backdropOf(node: Element | null): string {
  for (let at = node; at; at = at.parentElement) {
    const color = getComputedStyle(at).backgroundColor;
    if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') return color;
  }
  return getComputedStyle(document.body).backgroundColor;
}

export function Loupe() {
  const settle = useLoupe((state) => state.settle);
  return settle ? createPortal(<Picking settle={settle} />, document.body) : null;
}

function Picking({ settle }: { settle: (hex: string | undefined) => void }) {
  const [format] = useColorFormat();
  const lens = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number }>(undefined);
  const [hex, setHex] = useState<string>();

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      settle(undefined);
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [settle]);

  useEffect(() => {
    let frame = 0;
    let waiting = false;
    const read = (canvas: HTMLCanvasElement) => {
      waiting = false;
      const at = pointer.current;
      const context = lens.current?.getContext('2d', { willReadFrequently: true });
      const pixel = at && pixelAt(at, canvas.getBoundingClientRect(), canvas);
      if (!context || !pixel) return setHex(undefined);
      context.fillStyle = backdropOf(canvas);
      context.fillRect(0, 0, LOUPE_CELLS, LOUPE_CELLS);
      context.drawImage(canvas, pixel.x - CENTER, pixel.y - CENTER, LOUPE_CELLS, LOUPE_CELLS, 0, 0, LOUPE_CELLS, LOUPE_CELLS);
      const [r, g, b] = context.getImageData(CENTER, CENTER, 1, 1).data;
      setHex(`#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`);
    };
    const tick = () => {
      const capture = useStage.getState().capture;
      if (pointer.current && capture && !waiting) {
        waiting = true;
        capture(read);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const follow = (x: number, y: number) => {
    pointer.current = { x, y };
    const node = card.current;
    if (!node) return;
    const at = cardAt(
      { x, y },
      { width: node.offsetWidth, height: node.offsetHeight },
      { width: innerWidth, height: innerHeight },
    );
    node.style.translate = `${at.x}px ${at.y}px`;
  };

  return (
    <div
      className="fixed inset-0 z-[70] touch-none"
      style={{ cursor: CURSOR }}
      onPointerMove={(event) => follow(event.clientX, event.clientY)}
      onPointerDown={(event) => {
        event.stopPropagation();
        follow(event.clientX, event.clientY);
      }}
      onClick={(event) => {
        event.stopPropagation();
        settle(hex);
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        settle(undefined);
      }}
    >
      <div
        ref={card}
        data-shown={hex ? '' : undefined}
        className="glass-surface pointer-events-none fixed top-0 left-0 flex items-center gap-3 rounded-xl p-2 pr-4 text-xs opacity-0 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.5)] transition-opacity duration-150 data-shown:opacity-100"
      >
        <div className="relative overflow-hidden rounded-lg" style={{ width: SIDE, height: SIDE }}>
          <canvas ref={lens} width={LOUPE_CELLS} height={LOUPE_CELLS} className="size-full [image-rendering:pixelated]" />
          <span aria-hidden className="absolute inset-0" style={{ background: GRID }} />
          <span
            aria-hidden
            className="absolute rounded-[3px] border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.75),inset_0_0_0_1px_rgb(0_0_0/0.75)]"
            style={{ left: CENTER * CELL - 2, top: CENTER * CELL - 2, width: CELL + 4, height: CELL + 4 }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-foreground tabular-nums">
            <span
              aria-hidden
              className="size-3.5 rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
              style={{ background: hex }}
            />
            {hex && cssOf(hsvaOf(hex), format)}
          </span>
          <span className="flex items-center gap-1.5 text-subtle-foreground">
            Click to pick
            <kbd className="rounded border border-foreground/15 px-1 font-sans text-[10px]">esc</kbd>
          </span>
        </div>
      </div>
    </div>
  );
}
