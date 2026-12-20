import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { ExperimentMeta } from '@lab/kit';

import { isSlug, loadersSource, redirectsOf, registrySource, type Source } from './registry-source';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXPERIMENTS = join(ROOT, 'experiments');
const GENERATED = join(ROOT, 'lib/experiments');

const ENTRIES = ['meta', 'params', 'experiment'] as const;

const linked = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).dependencies ?? {};

const slugs = existsSync(EXPERIMENTS)
  ? readdirSync(EXPERIMENTS, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

const sources: Source[] = slugs.map((slug) => {
  if (!isSlug(slug)) throw new Error(`experiments/${slug}: a slug is kebab-case and starts with a letter`);
  const path = join(EXPERIMENTS, slug, 'package.json');
  if (!existsSync(path)) throw new Error(`experiments/${slug}: package.json is missing`);
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  if (manifest.name !== `@lab/${slug}`) throw new Error(`experiments/${slug}: package name must be @lab/${slug}`);
  if (!linked[`@lab/${slug}`]) throw new Error(`experiments/${slug}: run \`bun add '@lab/${slug}@workspace:*'\``);
  for (const entry of ENTRIES) {
    if (!manifest.exports?.[`./${entry}`]) throw new Error(`experiments/${slug}: exports "./${entry}" is missing`);
  }
  return { slug, demo: !!manifest.exports['./demo'] };
});

writeFileSync(join(GENERATED, 'registry.generated.ts'), registrySource(sources));
writeFileSync(join(GENERATED, 'loaders.generated.ts'), loadersSource(sources));

const metas = await Promise.all(
  slugs.map(async (slug) => [slug, ((await import(`@lab/${slug}/meta`)).default as ExperimentMeta).formerly] as const),
);
const routes = readdirSync(join(ROOT, 'app'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^[a-z]/.test(entry.name))
  .map((entry) => entry.name);
writeFileSync(
  join(GENERATED, 'redirects.generated.json'),
  `${JSON.stringify(redirectsOf(Object.fromEntries(metas), routes), null, 2)}\n`,
);
