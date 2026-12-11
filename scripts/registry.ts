import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXPERIMENTS = join(ROOT, 'experiments');
const OUT = join(ROOT, 'lib/experiments/registry.generated.ts');
const ENTRIES = ['meta', 'params', 'experiment'] as const;

const linked = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).dependencies ?? {};

const slugs = existsSync(EXPERIMENTS)
  ? readdirSync(EXPERIMENTS, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

for (const slug of slugs) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`experiments/${slug}: a slug is kebab-case`);
  const manifest = JSON.parse(readFileSync(join(EXPERIMENTS, slug, 'package.json'), 'utf8'));
  if (manifest.name !== `@lab/${slug}`) throw new Error(`experiments/${slug}: package name must be @lab/${slug}`);
  if (!linked[`@lab/${slug}`]) throw new Error(`experiments/${slug}: run \`bun add '@lab/${slug}@workspace:*'\``);
  for (const entry of ENTRIES) {
    if (!manifest.exports?.[`./${entry}`]) throw new Error(`experiments/${slug}: exports "./${entry}" is missing`);
  }
}

const identifier = (slug: string) => slug.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

const source = [
  "import { loaded, type Entry } from './types';",
  '',
  ...slugs.map((slug) => `import ${identifier(slug)} from '@lab/${slug}/meta';`),
  '',
  'export const registry: readonly Entry[] = [',
  ...slugs.map(
    (slug) =>
      `  { slug: '${slug}', meta: ${identifier(slug)}, load: async () => loaded((await import('@lab/${slug}/experiment')).default, (await import('@lab/${slug}/params')).params) },`,
  ),
  '];',
  '',
].join('\n');

writeFileSync(OUT, source);
