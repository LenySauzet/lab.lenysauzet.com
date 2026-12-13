import { toneOf, type AnyValues, type ExperimentMeta, type Tone } from '@lab/kit';

import { site, sourceOf } from '@/lib/site';

import type { Described } from './types';

export const dayOf = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const changedOn = ({ meta }: Described) => meta.updated ?? meta.date;

export const linksOf = ({ slug, meta }: Described) =>
  [
    meta.links?.post && { label: 'Read the article', href: `${site.blog}/posts/${meta.links.post}` },
    meta.links?.project && { label: 'See the project', href: `${site.portfolio}/#${meta.links.project}` },
    { label: 'View the source', href: sourceOf(slug) },
  ].filter((link) => !!link);

export function shareTone(meta: ExperimentMeta, values: AnyValues): Tone {
  const tone = toneOf(meta, values);
  return tone === 'theme' ? 'dark' : tone;
}
