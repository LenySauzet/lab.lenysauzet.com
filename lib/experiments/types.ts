import type { AnyValues, ExperimentMeta, Mount, Params, Schema } from '@lab/kit';

export interface Loaded {
  mount: Mount;
  params: Params;
}

export interface Entry {
  slug: string;
  meta: ExperimentMeta<AnyValues>;
  load: () => Promise<Loaded>;
}

export const loaded = <S extends Schema>(mount: Mount<S>, params: Params<S>) =>
  ({ mount, params }) as unknown as Loaded;
