import { decimals } from '@lab/kit';

import { clamp } from '@/lib/utils';

export interface Hsva {
  h: number;
  s: number;
  v: number;
  a: number;
}

type Rgb = readonly [number, number, number];

export const FORMATS = ['hex', 'rgb', 'hsl', 'oklch'] as const;
export type Format = (typeof FORMATS)[number];
export type ChannelFormat = Exclude<Format, 'hex'>;
export const FORMAT_NAMES: Record<Format, string> = { hex: 'Hex', rgb: 'RGB', hsl: 'HSL', oklch: 'OKLCH' };

export interface Channel {
  label: string;
  max: number;
  step: number;
}

export const CHANNELS: Record<ChannelFormat, readonly Channel[]> = {
  rgb: [
    { label: 'Red', max: 255, step: 1 },
    { label: 'Green', max: 255, step: 1 },
    { label: 'Blue', max: 255, step: 1 },
  ],
  hsl: [
    { label: 'Hue', max: 360, step: 1 },
    { label: 'Saturation', max: 100, step: 1 },
    { label: 'Lightness', max: 100, step: 1 },
  ],
  oklch: [
    { label: 'Lightness', max: 100, step: 1 },
    { label: 'Chroma', max: 0.4, step: 0.01 },
    { label: 'Hue', max: 360, step: 1 },
  ],
};

const NUDGES: Record<string, readonly ['s' | 'v', -1 | 1]> = {
  ArrowRight: ['s', 1],
  ArrowLeft: ['s', -1],
  ArrowUp: ['v', 1],
  ArrowDown: ['v', -1],
};

const round = (value: number, step: number) => Number((Math.round(value / step) * step).toFixed(decimals(step)));

const toRgb = (values: readonly number[]) => [values[0], values[1], values[2]] as const;

export function parseHex(input: string, alpha = false) {
  const digits = /^#?([0-9a-f]+)$/i.exec(input.trim())?.[1].toLowerCase();
  const lengths = alpha ? [3, 4, 6, 8] : [3, 6];
  if (!digits || !lengths.includes(digits.length)) return undefined;
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join('') : digits;
  return `#${alpha && full.length === 6 ? `${full}ff` : full}`;
}

function rgbOfHex(hex: string): Rgb {
  const packed = parseInt(hex.slice(1, 7), 16);
  return toRgb([packed >> 16, packed >> 8, packed].map((channel) => (channel & 255) / 255));
}

function hsvOfRgb([r, g, b]: Rgb) {
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const sector = !range ? 0 : max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: sector * 60, s: max ? range / max : 0, v: max };
}

function rgbOf({ h, s, v }: Hsva): Rgb {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return v - v * s * clamp(Math.min(k, 4 - k), 0, 1);
  };
  return [channel(5), channel(3), channel(1)];
}

const pair = (fraction: number) =>
  Math.round(clamp(fraction, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0');

export function hsvaOf(hex: string): Hsva {
  return { ...hsvOfRgb(rgbOfHex(hex)), a: hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1 };
}

export function hexOfBytes([r, g, b]: Iterable<number>) {
  return `#${[r, g, b].map((byte) => pair(byte / 255)).join('')}`;
}

export function hexOf(hsva: Hsva, alpha = false) {
  return `#${rgbOf(hsva).map(pair).join('')}${alpha ? pair(hsva.a) : ''}`;
}

function keepHue(next: Hsva, was: Hsva): Hsva {
  if (!next.v) return { ...was, v: 0, a: next.a };
  return next.s ? next : { ...next, h: was.h };
}

export function hsvFor(hex: string, was: Hsva, alpha = false): Hsva {
  const color = parseHex(hex, alpha);
  if (!color || color === hexOf(was, alpha)) return was;
  return keepHue(hsvaOf(color), was);
}

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function oklchOf(rgb: Rgb) {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  return [L * 100, C, C < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

function rgbOfOklch([L, C, H]: readonly number[]): Rgb {
  const angle = (H * Math.PI) / 180;
  const [A, B] = [C * Math.cos(angle), C * Math.sin(angle)];
  const l = (L / 100 + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L / 100 - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L / 100 - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return toRgb(
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((c) => gamma(clamp(c, 0, 1))),
  );
}

function hslOf({ h, s, v }: Hsva) {
  const l = v * (1 - s / 2);
  const saturation = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return [h, saturation * 100, l * 100];
}

function hsvOfHsl([h, saturation, lightness]: readonly number[]) {
  const [s, l] = [saturation / 100, lightness / 100];
  const v = l + s * Math.min(l, 1 - l);
  return { h, s: v ? 2 * (1 - l / v) : 0, v };
}

export function channelsOf(hsva: Hsva, format: ChannelFormat, finer = 1) {
  const raw = format === 'hsl' ? hslOf(hsva) : format === 'rgb' ? rgbOf(hsva).map((c) => c * 255) : oklchOf(rgbOf(hsva));
  return raw.map((value, index) => round(value, CHANNELS[format][index].step / finer));
}

export function fromChannels(format: ChannelFormat, values: readonly number[], was: Hsva): Hsva {
  const within = values.map((value, index) => clamp(value, 0, CHANNELS[format][index].max));
  const hsv =
    format === 'hsl' ? hsvOfHsl(within) : hsvOfRgb(format === 'rgb' ? toRgb(within.map((c) => c / 255)) : rgbOfOklch(within));
  return keepHue({ ...hsv, a: was.a }, was);
}

export function cssOf(hsva: Hsva, format: Format, alpha = false) {
  if (format === 'hex') return hexOf(hsva, alpha && hsva.a < 1).toUpperCase();
  const [x, y, z] = channelsOf(hsva, format, format === 'oklch' ? 10 : 1);
  const body = format === 'rgb' ? `${x} ${y} ${z}` : format === 'hsl' ? `${x} ${y}% ${z}%` : `${x}% ${y} ${z}`;
  return `${format}(${body}${alpha && hsva.a < 1 ? ` / ${Math.round(hsva.a * 100)}%` : ''})`;
}

export function readoutOf(hsva: Hsva, format: Format) {
  return format === 'hex' ? hexOf(hsva).toUpperCase() : `${FORMAT_NAMES[format]} ${channelsOf(hsva, format).join(' ')}`;
}

export function readoutLength(format: Format) {
  if (format === 'hex') return 7;
  const widest = CHANNELS[format].map(({ max, step }) => max.toFixed(decimals(step)).length);
  return FORMAT_NAMES[format].length + widest.reduce((sum, width) => sum + width + 1, 0);
}

export function nudgeHsv(hsva: Hsva, key: string, coarse: boolean): Hsva | undefined {
  const nudge = NUDGES[key];
  if (!nudge) return undefined;
  const [channel, direction] = nudge;
  return { ...hsva, [channel]: clamp(hsva[channel] + direction * (coarse ? 0.1 : 0.01), 0, 1) };
}

export function nudgeAlong(value: number, key: string, coarse: boolean, { max, step }: Pick<Channel, 'max' | 'step'>) {
  if (key === 'Home') return 0;
  if (key === 'End') return max;
  const direction = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0;
  return direction ? clamp(round(value + direction * step * (coarse ? 10 : 1), step), 0, max) : undefined;
}
