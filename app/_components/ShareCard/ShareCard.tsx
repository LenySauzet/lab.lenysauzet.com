import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Tone } from '@lab/kit';
import { ImageResponse } from 'next/og';

import { MARK } from '../Home/mark';

export const SHARE_SIZE = { width: 1200, height: 630 };

const CELL = 112;
const MARK_SIZE = 60;
const INSET = (CELL - MARK_SIZE) / 2;
const BAND = (SHARE_SIZE.height - CELL) / 2;
const PAD = INSET + 8;

const INKS = {
  dark: { text: '#ffffff', muted: 'rgba(255,255,255,0.65)', line: 'rgba(255,255,255,0.16)', ground: '#0a0a0b', backdrop: 0.75 },
  light: { text: '#111113', muted: 'rgba(17,17,19,0.7)', line: 'rgba(17,17,19,0.16)', ground: '#f4f4f5', backdrop: 0.6 },
};

const font = (file: string) => readFile(join(process.cwd(), 'public/fonts', file));

interface Card {
  title: string;
  byline: string;
  tone: Tone;
  backdrop?: string;
}

export async function shareCard({ title, byline, tone, backdrop }: Card) {
  const ink = INKS[tone];
  const dashed = `1px dashed ${ink.line}`;
  const [geist, departure] = await Promise.all([font('Geist-Medium.woff'), font('DepartureMono-Regular.woff')]);

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', position: 'relative', background: ink.ground }}>
      {backdrop && (
        <img
          src={backdrop}
          alt=""
          width={SHARE_SIZE.width}
          height={SHARE_SIZE.height}
          style={{ position: 'absolute', objectFit: 'cover', opacity: ink.backdrop }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: BAND,
          height: CELL,
          display: 'flex',
          borderTop: dashed,
          borderBottom: dashed,
        }}
      />
      <div style={{ display: 'flex', width: '100%', height: '100%', justifyContent: 'center' }}>
        <div style={{ display: 'flex', width: CELL, borderLeft: dashed, borderRight: dashed, paddingTop: BAND + INSET }}>
          <svg width={MARK_SIZE} height={MARK_SIZE} viewBox="0 0 32 32" style={{ marginLeft: INSET - 1 }}>
            <path d={MARK} fill={ink.text} fillRule="evenodd" />
          </svg>
        </div>
        <div style={{ display: 'flex', position: 'relative', borderRight: dashed, paddingLeft: PAD, paddingRight: PAD }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              height: CELL,
              marginTop: BAND,
              fontFamily: 'Geist',
              fontSize: 60,
              letterSpacing: -1.8,
              color: ink.text,
            }}
          >
            {title}
          </div>
          <div
            style={{
              position: 'absolute',
              left: PAD,
              top: BAND + CELL + 22,
              display: 'flex',
              fontFamily: 'Departure Mono',
              fontSize: 15,
              whiteSpace: 'nowrap',
              color: ink.muted,
            }}
          >
            {byline}
          </div>
        </div>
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
