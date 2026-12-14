import type { AnyValues, Demo, ExperimentMeta, Mount, Params, Schema, View } from '@lab/kit';

export interface Loaded {
  mount: Mount | View;
  params: Params;
  demo?: Demo;
}

export interface Entry {
  slug: string;
  meta: ExperimentMeta<AnyValues>;
  params: () => Promise<Params>;
  demo?: true;
}

export type Described = Pick<Entry, 'slug' | 'meta'>;

export const loaded = <S extends Schema>(mount: Mount<S> | View<S>, params: Params<S>, demo?: Demo) =>
  ({ mount, params, demo }) as unknown as Loaded;
