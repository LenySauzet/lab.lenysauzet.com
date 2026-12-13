'use client';

import { PipetteIcon } from '@hugeicons/core-free-icons';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useColorFormat } from '@/hooks/use-color-format';
import { useLoupe } from '@/hooks/use-loupe';
import { useStage } from '@/hooks/use-stage';
import { hexOfBytes, hsvaOf, readoutLength, readoutOf } from '@/lib/panel/color';
import { cardAt, LOUPE_CELLS, pixelAt } from '@/lib/stage/loupe';

const CENTER = Math.floor(LOUPE_CELLS / 2);
const CELL = 5;
const SIDE = LOUPE_CELLS * CELL;
const [GLASS, ...BULB] = PipetteIcon.map(([, { d }]) => `<path d="${String(d)}"/>`);
const SHAPE = [GLASS, ...BULB].join('');
const CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><g fill="white" stroke="white" stroke-width="3">${SHAPE}</g><g stroke="black" stroke-width="1.5"><g fill="white">${GLASS}</g><g fill="black">${BULB.join('')}</g></g></svg>`,
)}") 3 19, crosshair`;
const GRID = `linear-gradient(to right, rgb(0 0 0 / 0.08) 1px, transparent 1px) -1px 0 / ${CELL}px ${CELL}px, linear-gradient(to bottom, rgb(0 0 0 / 0.08) 1px, transparent 1px) 0 -1px / ${CELL}px ${CELL}px`;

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
  const moved = useRef(false);
  const reduced = useReducedMotion();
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
    let waitingOn: unknown;
    let ground: string | undefined;
    const read = (canvas: HTMLCanvasElement) => {
      waitingOn = undefined;
      const at = pointer.current;
      const context = lens.current?.getContext('2d', { willReadFrequently: true });
      const pixel = at && pixelAt(at, canvas.getBoundingClientRect(), canvas);
      if (!context || !pixel) return setHex(undefined);
      ground ??= backdropOf(canvas);
      context.fillStyle = ground;
      context.fillRect(0, 0, LOUPE_CELLS, LOUPE_CELLS);
      context.drawImage(canvas, pixel.x - CENTER, pixel.y - CENTER, LOUPE_CELLS, LOUPE_CELLS, 0, 0, LOUPE_CELLS, LOUPE_CELLS);
      setHex(hexOfBytes(context.getImageData(CENTER, CENTER, 1, 1).data));
    };
    const tick = () => {
      const { capture, paused } = useStage.getState();
      const due = moved.current || !(paused || reduced);
      if (pointer.current && capture && capture !== waitingOn && due) {
        waitingOn = capture;
        moved.current = false;
        capture(read);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  const follow = (x: number, y: number) => {
    pointer.current = { x, y };
    moved.current = true;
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
        className="glass-surface pointer-events-none fixed top-0 left-0 flex items-center gap-2.5 rounded-xl p-1.5 pr-3 text-[11px] opacity-0 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.5)] transition-opacity duration-150 data-shown:opacity-100"
      >
        <div className="relative overflow-hidden rounded-md" style={{ width: SIDE, height: SIDE }}>
          <canvas ref={lens} width={LOUPE_CELLS} height={LOUPE_CELLS} className="size-full [image-rendering:pixelated]" />
          <span aria-hidden className="absolute inset-0" style={{ background: GRID }} />
          <span
            aria-hidden
            className="absolute rounded-[2px] border-[1.5px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.75),inset_0_0_0_1px_rgb(0_0_0/0.75)]"
            style={{ left: CENTER * CELL - 2, top: CENTER * CELL - 2, width: CELL + 4, height: CELL + 4 }}
          />
        </div>
        <div className="flex flex-col gap-[3px]">
          <span className="flex h-4 items-center gap-1.5 font-mono text-muted-foreground">
            <span
              aria-hidden
              className="size-3 rounded-[3px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
              style={{ background: hex }}
            />
            <span style={{ minWidth: `${readoutLength(format)}ch` }}>{hex && readoutOf(hsvaOf(hex), format)}</span>
          </span>
          <kbd className="flex h-4 w-fit items-center rounded border border-foreground/15 px-1 font-sans text-[10px] text-subtle-foreground">
            esc
          </kbd>
        </div>
      </div>
    </div>
  );
}
