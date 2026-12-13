import type { AnyValues, ExperimentMeta, Mount, Params, Schema } from '@lab/kit';

export interface Loaded {
  mount: Mount;
  params: Params;
}

export interface Entry {
  slug: string;
  meta: ExperimentMeta<AnyValues>;
  params: () => Promise<Params>;
  load: () => Promise<Loaded>;
}

export type Described = Pick<Entry, 'slug' | 'meta'>;

export const loaded = <S extends Schema>(mount: Mount<S>, params: Params<S>) =>
  ({ mount, params }) as unknown as Loaded;
