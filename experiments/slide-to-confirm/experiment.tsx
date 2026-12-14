import { defineComponent, type ComponentProps } from '@lab/react';

import type { params } from './params';
import { SlideToConfirm } from './slide-to-confirm';

type Schema = (typeof params)['schema'];

function Experiment({ values }: ComponentProps<Schema>) {
  return (
    <div className="grid size-full place-items-center p-6">
      <SlideToConfirm threshold={values.threshold} resetAfter={values.hold} />
    </div>
  );
}

export default defineComponent<Schema>(Experiment);
