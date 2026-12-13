import { SHARE_SIZE, shareCard } from '@/app/_components/ShareCard';
import { mediaOf } from '@/lib/cdn';
import { site } from '@/lib/site';

export const size = SHARE_SIZE;
export const contentType = 'image/png';
export const alt = site.name;

export default function Image() {
  return shareCard({ title: 'The Lab', byline: '@LenySauzet', tone: 'dark', backdrop: mediaOf('home').poster });
}
