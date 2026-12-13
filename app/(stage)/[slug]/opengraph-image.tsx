import { toneOf } from '@lab/kit';

import { SHARE_SIZE, shareCard } from '@/app/_components/ShareCard';
import { catalogue, findEntry } from '@/lib/experiments/catalogue';
import { mediaOf } from '@/lib/cdn';

export const size = SHARE_SIZE;
export const contentType = 'image/png';

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export const alt = 'An experiment from The Lab of Lény Sauzet';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const entry = findEntry((await params).slug)!;
  const { defaults } = await entry.params();
  const tone = toneOf(entry.meta, defaults);
  return shareCard({
    title: entry.meta.title,
    byline: `@LenySauzet · ${entry.meta.date.slice(0, 4)}`,
    tone: tone === 'theme' ? 'dark' : tone,
    backdrop: mediaOf(entry.slug).poster,
  });
}
