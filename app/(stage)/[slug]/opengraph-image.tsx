import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { MARK } from '@/app/_components/Home/mark';
import { mediaOf } from '@/lib/cdn';
import { catalogue } from '@/lib/experiments/catalogue';
import { entryOrNotFound } from '@/lib/experiments/metadata';
import { shareTone } from '@/lib/experiments/presentation';
import { SHARE_SIZE, site } from '@/lib/site';

export const size = SHARE_SIZE;
export const contentType = 'image/png';
export const alt = `An experiment from ${site.name}`;

export const dynamicParams = false;

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

const { width: WIDTH, height: HEIGHT } = SHARE_SIZE;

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
  dark: { text: '#ffffff', muted: 'rgba(255,255,255,0.8)', ground: '#0a0a0b' },
  light: { text: '#111113', muted: 'rgba(17,17,19,0.8)', ground: '#f4f4f5' },
};

const font = (file: string) => readFile(join(process.cwd(), 'assets/fonts', file));

function Guides({ color }: { color: string }) {
  const stops = [
    <stop key="start" offset="0" stopColor={color} stopOpacity="0" />,
    <stop key="middle" offset="0.5" stopColor={color} stopOpacity="0.5" />,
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

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const entry = await entryOrNotFound(params);
  const ink = INKS[shareTone(entry.meta, (await entry.params()).defaults)];
  const [geist, departure] = await Promise.all([font('Geist-Medium.woff'), font('DepartureMono-Regular.woff')]);
  const backdrop = mediaOf(entry.slug)?.poster;

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', position: 'relative', background: ink.ground }}>
      {backdrop && (
        <img src={backdrop} alt="" width={WIDTH} height={HEIGHT} style={{ position: 'absolute', objectFit: 'cover' }} />
      )}
      <Guides color={ink.text} />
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
        {entry.meta.title}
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
        {`${site.handle} · ${entry.meta.date.slice(0, 4)}`}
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
