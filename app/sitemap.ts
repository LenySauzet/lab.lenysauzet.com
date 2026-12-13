import type { MetadataRoute } from 'next';

import { indexed } from '@/lib/experiments/catalogue';
import { changedOn } from '@/lib/experiments/presentation';
import { site, urlOf } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = indexed.map(changedOn).sort().at(-1);
  return [
    { url: site.url, ...(latest && { lastModified: latest }) },
    ...indexed.map((entry) => ({ url: urlOf(entry.slug), lastModified: changedOn(entry) })),
  ];
}
