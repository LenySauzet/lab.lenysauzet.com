import { ImageResponse } from 'next/og';

import { mediaOf } from '@/lib/cdn';
import { SHARE_SIZE, site } from '@/lib/site';

export const size = SHARE_SIZE;
export const contentType = 'image/png';
export const alt = site.name;

export default function Image() {
  const poster = mediaOf('home')?.poster;
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0a0a0b' }}>
      {poster && <img src={poster} alt="" {...SHARE_SIZE} style={{ objectFit: 'cover' }} />}
    </div>,
    SHARE_SIZE,
  );
}
