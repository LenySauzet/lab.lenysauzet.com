import { clamp } from '@/lib/utils';

export interface Hsv {
  h: number;
  s: number;
  v: number;
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const NUDGES: Record<string, readonly ['h' | 's' | 'v', -1 | 1]> = {
  ArrowRight: ['s', 1],
  ArrowLeft: ['s', -1],
  ArrowUp: ['v', 1],
  ArrowDown: ['v', -1],
};

export function parseHex(input: string) {
  const digits = HEX.exec(input.trim())?.[1].toLowerCase();
  if (!digits) return undefined;
  return `#${digits.length === 3 ? [...digits].map((digit) => digit + digit).join('') : digits}`;
}

export function hsvOf(hex: string): Hsv {
  const packed = parseInt(hex.slice(1), 16);
  const [r, g, b] = [packed >> 16, packed >> 8, packed].map((channel) => (channel & 255) / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const sector = !range ? 0 : max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: sector * 60, s: max ? range / max : 0, v: max };
}

export function hexOf({ h, s, v }: Hsv) {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return v - v * s * clamp(Math.min(k, 4 - k), 0, 1);
  };
  return `#${[5, 3, 1]
    .map((offset) =>
      Math.round(channel(offset) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

export function hsvFor(hex: string, was: Hsv): Hsv {
  const color = parseHex(hex);
  if (!color || color === hexOf(was)) return was;
  const next = hsvOf(color);
  if (!next.v) return { h: was.h, s: was.s, v: 0 };
  return next.s ? next : { ...next, h: was.h };
}

export function nudgeHsv(hsv: Hsv, key: string, coarse: boolean): Hsv | undefined {
  const nudge = NUDGES[key];
  if (!nudge) return undefined;
  const [channel, direction] = nudge;
  return { ...hsv, [channel]: clamp(hsv[channel] + direction * (coarse ? 0.1 : 0.01), 0, 1) };
}

export function nudgeHue(h: number, key: string, coarse: boolean) {
  if (key === 'Home') return 0;
  if (key === 'End') return 360;
  const direction = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0;
  return direction ? clamp(h + direction * (coarse ? 10 : 1), 0, 360) : undefined;
}
