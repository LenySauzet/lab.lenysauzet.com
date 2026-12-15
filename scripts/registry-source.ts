const SLUG = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const isSlug = (slug: string) => SLUG.test(slug);

const identifier = (slug: string) => `meta_${slug.replaceAll('-', '_')}`;

export interface Source {
  slug: string;
  demo: boolean;
}

const params = (slug: string) => `async () => (await import('@lab/${slug}/params')).params`;

const load = ({ slug, demo }: Source) =>
  demo
    ? `async () => { const [{ default: mount }, { params }, { default: demo }] = await Promise.all([import('@lab/${slug}/experiment'), import('@lab/${slug}/params'), import('@lab/${slug}/demo')]); return loaded(mount, params, demo); }`
    : `async () => { const [{ default: mount }, { params }] = await Promise.all([import('@lab/${slug}/experiment'), import('@lab/${slug}/params')]); return loaded(mount, params); }`;

export const registrySource = (sources: readonly Source[]) =>
  [
    "import type { Entry } from './types';",
    '',
    ...sources.map(({ slug }) => `import ${identifier(slug)} from '@lab/${slug}/meta';`),
    '',
    'export const registry: readonly Entry[] = [',
    ...sources.map(
      ({ slug, demo }) =>
        `  { slug: '${slug}', meta: ${identifier(slug)}, params: ${params(slug)}${demo ? ', demo: true' : ''} },`,
    ),
    '];',
    '',
  ].join('\n');

export const loadersSource = (sources: readonly Source[]) =>
  [
    "import { loaded, type Loaded } from './types';",
    '',
    'export const loaders: Readonly<Record<string, () => Promise<Loaded>>> = {',
    ...sources.map((source) => `  '${source.slug}': ${load(source)},`),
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
