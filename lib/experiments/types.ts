import type { AnyValues, ExperimentMeta, Mount, Params, Schema, View } from '@lab/kit';

export interface Loaded {
  mount: Mount | View;
  params: Params;
}

export interface Entry {
  slug: string;
  meta: ExperimentMeta<AnyValues>;
  params: () => Promise<Params>;
}

export type Described = Pick<Entry, 'slug' | 'meta'>;

export const loaded = <S extends Schema>(mount: Mount<S> | View<S>, params: Params<S>) =>
  ({ mount, params }) as unknown as Loaded;
