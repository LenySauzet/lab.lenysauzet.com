import { site, sourceOf } from '@/lib/site';

import type { Entry } from './types';

export const dayOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const linksOf = ({ slug, meta }: Pick<Entry, 'slug' | 'meta'>) =>
  [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(slug) },
  ].filter((link) => !!link);
