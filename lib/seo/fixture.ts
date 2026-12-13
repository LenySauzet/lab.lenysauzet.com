import type { ExperimentMeta } from '@lab/kit';

export const described = (slug: string, meta: Partial<ExperimentMeta> = {}) => ({
  slug,
  meta: {
    title: 'Orb',
    summary: 'An amber sphere.',
    description: 'One lit shape on a dark stage.',
    date: '2026-10-14',
    collection: 'shaders',
    stack: ['three.js', 'TSL'],
    needs: { gpu: 'webgl2', mobile: true },
    controls: 'panel',
    stage: { tone: 'dark' },
    ...meta,
  } satisfies ExperimentMeta,
});
