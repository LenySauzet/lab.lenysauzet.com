import type { MetadataRoute } from 'next';

import { catalogue } from '@/lib/experiments/catalogue';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = catalogue.filter((entry) => !entry.meta.draft);
  const changed = entries.map(({ meta }) => meta.updated ?? meta.date).sort();
  return [
    { url: site.url, ...(changed.length && { lastModified: changed.at(-1) }) },
    ...entries.map(({ slug, meta }) => ({ url: `${site.url}/${slug}`, lastModified: meta.updated ?? meta.date })),
  ];
}
