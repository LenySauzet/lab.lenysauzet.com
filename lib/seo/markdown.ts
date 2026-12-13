import type { Control, Needs } from '@lab/kit';

import { byCollection } from '@/lib/experiments/order';
import { linksOf } from '@/lib/experiments/presentation';
import type { Described } from '@/lib/experiments/types';
import { defaultOf, labelOf, typeOf } from '@/lib/panel/controls';
import { site, urlOf } from '@/lib/site';

const GPU_NAMES: Record<Needs['gpu'], string> = { none: 'any browser', webgl2: 'WebGL 2', webgpu: 'WebGPU' };

const capitalised = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export const markdownOf = (slug: string) => `${urlOf(slug)}/index.md`;

const controlLine = (key: string, control: Control) => {
  const fallback = defaultOf(control);
  const facts = [typeOf(control), fallback && `default ${fallback}`].filter(Boolean).join(', ');
  return `- **${labelOf(key, control)}** (${facts})${control.description ? `: ${control.description}` : ''}`;
};

export function experimentMarkdown({ slug, meta }: Described, controls: ReadonlyMap<string, Control>) {
  const section = (title: string, lines: readonly string[]) => (lines.length ? ['', `## ${title}`, '', ...lines] : []);
  return [
    `# ${meta.title}`,
    '',
    `> ${meta.summary}`,
    '',
    meta.description,
    '',
    `- Live: ${urlOf(slug)}`,
    `- Author: [${site.author}](${site.portfolio})`,
    `- Collection: ${meta.collection}`,
    `- Published: ${meta.date}`,
    ...(meta.updated ? [`- Updated: ${meta.updated}`] : []),
    `- Built with: ${meta.stack.join(', ')}`,
    `- Runs on: ${GPU_NAMES[meta.needs.gpu]}${meta.needs.mobile ? ', phones included' : ', desktop only'}`,
    ...section(
      'Controls',
      [...controls].map(([key, control]) => controlLine(key, control)),
    ),
    ...section(
      'Credits',
      (meta.credits ?? []).map(({ label, href }) => `- [${label}](${href})`),
    ),
    ...section(
      'Links',
      linksOf({ slug, meta }).map(({ label, href }) => `- [${label}](${href})`),
    ),
    '',
  ].join('\n');
}

export const llmsText = (entries: readonly Described[]) =>
  [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Each experiment runs live in the browser at its own address, with its controls, and has a Markdown version listed below. The lab is made by ${site.author}.`,
    ...byCollection(entries).flatMap(({ collection, entries: group }) => [
      '',
      `## ${capitalised(collection)}`,
      '',
      ...group.map(({ slug, meta }) => `- [${meta.title}](${markdownOf(slug)}): ${meta.summary}`),
    ]),
    '',
    '## Elsewhere',
    '',
    `- [${site.author}](${site.portfolio}): the portfolio, with background and projects`,
    `- [Blog](${site.blog}/llms.txt): the articles`,
    `- [Source](${site.repository}): the lab's code`,
    '',
  ].join('\n');
