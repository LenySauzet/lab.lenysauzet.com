const SLUG = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const isSlug = (slug: string) => SLUG.test(slug);

const identifier = (slug: string) => `meta_${slug.replaceAll('-', '_')}`;

const params = (slug: string) => `async () => (await import('@lab/${slug}/params')).params`;

const load = (slug: string) =>
  `async () => { const [{ default: mount }, { params }] = await Promise.all([import('@lab/${slug}/experiment'), import('@lab/${slug}/params')]); return loaded(mount, params); }`;

export const registrySource = (slugs: readonly string[]) =>
  [
    "import { loaded, type Entry } from './types';",
    '',
    ...slugs.map((slug) => `import ${identifier(slug)} from '@lab/${slug}/meta';`),
    '',
    'export const registry: readonly Entry[] = [',
    ...slugs.map((slug) => `  { slug: '${slug}', meta: ${identifier(slug)}, params: ${params(slug)}, load: ${load(slug)} },`),
    '];',
    '',
  ].join('\n');
