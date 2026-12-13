import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Tone } from '@lab/kit';
import { ImageResponse } from 'next/og';

import { MARK } from '../Home/mark';

const WIDTH = 1200;
const HEIGHT = 630;

export const SHARE_SIZE = { width: WIDTH, height: HEIGHT };

const CELL = 124;
const COLUMN = 472;
const MARK_SIZE = 80;
const INSET = (CELL - MARK_SIZE) / 2;
const PAD = 30;

const LEFT = (WIDTH - CELL - COLUMN) / 2;
const TOP = (HEIGHT - CELL) / 2;
const VERTICALS = [LEFT, LEFT + CELL, LEFT + CELL + COLUMN];
const HORIZONTALS = [TOP, TOP + CELL];

const INKS = {
  dark: { text: '#ffffff', muted: 'rgba(255,255,255,0.8)', line: '#ffffff', ground: '#0a0a0b' },
  light: { text: '#111113', muted: 'rgba(17,17,19,0.8)', line: '#111113', ground: '#f4f4f5' },
};

const font = (file: string) => readFile(join(process.cwd(), 'public/fonts', file));

interface Card {
  title: string;
  byline: string;
  tone: Tone;
  backdrop?: string;
}

function Guides({ color }: { color: string }) {
  const stops = [
    <stop key="start" offset="0" stopColor={color} stopOpacity="0" />,
    <stop key="middle" offset="0.5" stopColor={color} stopOpacity="0.4" />,
    <stop key="end" offset="1" stopColor={color} stopOpacity="0" />,
  ];
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute', top: 0, left: 0 }}>
      <defs>
        <linearGradient id="across" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIDTH} y2="0">
          {stops}
        </linearGradient>
        <linearGradient id="down" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={HEIGHT}>
          {stops}
        </linearGradient>
      </defs>
      {HORIZONTALS.map((y) => (
        <line key={y} x1="0" y1={y + 0.5} x2={WIDTH} y2={y + 0.5} stroke="url(#across)" strokeWidth="1" strokeDasharray="4 4" />
      ))}
      {VERTICALS.map((x) => (
        <line key={x} x1={x + 0.5} y1="0" x2={x + 0.5} y2={HEIGHT} stroke="url(#down)" strokeWidth="1" strokeDasharray="4 4" />
      ))}
    </svg>
  );
}

export async function shareCard({ title, byline, tone, backdrop }: Card) {
  const ink = INKS[tone];
  const [geist, departure] = await Promise.all([font('Geist-Medium.woff'), font('DepartureMono-Regular.woff')]);

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', position: 'relative', background: ink.ground }}>
      {backdrop && (
        <img src={backdrop} alt="" width={WIDTH} height={HEIGHT} style={{ position: 'absolute', objectFit: 'cover' }} />
      )}
      <Guides color={ink.line} />
      <svg
        width={MARK_SIZE}
        height={MARK_SIZE}
        viewBox="0 0 32 32"
        style={{ position: 'absolute', left: LEFT + INSET, top: TOP + INSET }}
      >
        <path d={MARK} fill={ink.text} fillRule="evenodd" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: LEFT + CELL + PAD,
          top: TOP,
          height: CELL,
          display: 'flex',
          alignItems: 'center',
          fontFamily: 'Geist',
          fontSize: 56,
          letterSpacing: -1.4,
          color: ink.text,
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: 'absolute',
          left: LEFT + CELL + PAD,
          top: TOP + CELL + 30,
          display: 'flex',
          fontFamily: 'Departure Mono',
          fontSize: 15,
          color: ink.muted,
        }}
      >
        {byline}
      </div>
    </div>,
    {
      ...SHARE_SIZE,
      fonts: [
        { name: 'Geist', data: geist, weight: 500 },
        { name: 'Departure Mono', data: departure, weight: 400 },
      ],
    },
  );
}
