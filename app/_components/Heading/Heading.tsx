import type { ExperimentMeta } from '@lab/kit';

export function Heading({ meta }: { meta: Pick<ExperimentMeta, 'title' | 'collection'> }) {
  return (
    <p className="halo pointer-events-none absolute top-6 left-6 z-40 flex items-baseline gap-3 text-sm">
      <span className="font-medium text-ink">{meta.title}</span>
      <span className="text-ink-muted capitalize">{meta.collection}</span>
    </p>
  );
}
