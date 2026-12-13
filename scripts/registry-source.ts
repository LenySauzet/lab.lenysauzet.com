const SLUG = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const isSlug = (slug: string) => SLUG.test(slug);

const identifier = (slug: string) => `meta_${slug.replaceAll('-', '_')}`;

const params = (slug: string) => `async () => (await import('@lab/${slug}/params')).params`;

const load = (slug: string) =>
  `async () => { const [{ default: mount }, { params }] = await Promise.all([import('@lab/${slug}/experiment'), import('@lab/${slug}/params')]); return loaded(mount, params); }`;

export const registrySource = (slugs: readonly string[]) =>
  [
    "import type { Entry } from './types';",
    '',
    ...slugs.map((slug) => `import ${identifier(slug)} from '@lab/${slug}/meta';`),
    '',
    'export const registry: readonly Entry[] = [',
    ...slugs.map((slug) => `  { slug: '${slug}', meta: ${identifier(slug)}, params: ${params(slug)} },`),
    '];',
    '',
  ].join('\n');

export const loadersSource = (slugs: readonly string[]) =>
  [
    "import { loaded, type Loaded } from './types';",
    '',
    'export const loaders: Readonly<Record<string, () => Promise<Loaded>>> = {',
    ...slugs.map((slug) => `  '${slug}': ${load(slug)},`),
    '};',
    '',
  ].join('\n');

export interface Redirect {
  source: string;
  destination: string;
  permanent: true;
}

export function redirectsOf(
  formerly: Readonly<Record<string, readonly string[] | undefined>>,
  routes: readonly string[],
): Redirect[] {
  const owners = new Map<string, string>();
  for (const [slug, names] of Object.entries(formerly)) {
    for (const name of names ?? []) {
      if (!isSlug(name)) throw new Error(`experiments/${slug}: former name "${name}" is not a slug`);
      if (Object.hasOwn(formerly, name)) throw new Error(`experiments/${slug}: "${name}" is still an experiment of its own`);
      if (routes.includes(name)) throw new Error(`experiments/${slug}: "${name}" is a route of the lab`);
      const owner = owners.get(name);
      if (owner) throw new Error(`experiments/${slug}: "${name}" was already ${owner}'s name`);
      owners.set(name, slug);
    }
  }
  return [...owners].map(([name, slug]) => ({ source: `/${name}/:path*`, destination: `/${slug}/:path*`, permanent: true }));
}
