import { defineComponent, type ComponentProps } from '@lab/react';

import { Files } from './files';
import type { params } from './params';

type Schema = (typeof params)['schema'];

function Experiment({ values, surface }: ComponentProps<Schema>) {
  return (
    <div className="grid size-full place-items-center p-6">
      <Files side={values.side} align={values.align} sideOffset={values.offset} container={surface} />
    </div>
  );
}

export default defineComponent<Schema>(Experiment);
