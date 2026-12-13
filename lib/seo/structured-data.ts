import { mediaOf } from '@/lib/cdn';
import { changedOn } from '@/lib/experiments/presentation';
import type { Described } from '@/lib/experiments/types';
import { site, sourceOf, urlOf } from '@/lib/site';

export const PERSON_ID = `${site.portfolio}/#person`;

const LAB_ID = `${site.url}/#lab`;

const person = { '@type': 'Person', '@id': PERSON_ID, name: site.author, url: site.portfolio };

const idOf = (slug: string) => `${urlOf(slug)}#experiment`;

export const labData = (entries: readonly Described[]) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': LAB_ID,
  url: site.url,
  name: site.name,
  description: site.description,
  inLanguage: 'en',
  author: person,
  publisher: person,
  hasPart: entries.map(({ slug, meta }) => ({ '@type': 'CreativeWork', '@id': idOf(slug), name: meta.title, url: urlOf(slug) })),
});

export const experimentData = ({ slug, meta }: Described) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  '@id': idOf(slug),
  url: urlOf(slug),
  name: meta.title,
  abstract: meta.summary,
  description: meta.description,
  datePublished: meta.date,
  dateModified: changedOn({ slug, meta }),
  genre: meta.collection,
  keywords: meta.stack.join(', '),
  image: mediaOf(slug)?.poster,
  inLanguage: 'en',
  isAccessibleForFree: true,
  author: person,
  isPartOf: { '@id': LAB_ID },
  isBasedOn: {
    '@type': 'SoftwareSourceCode',
    codeRepository: site.repository,
    url: sourceOf(slug),
    programmingLanguage: 'TypeScript',
  },
});

export const serialize = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
