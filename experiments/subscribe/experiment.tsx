import { defineComponent, type ComponentProps } from '@lab/react';

import type { params } from './params';
import { Subscribe } from './subscribe';

type Schema = (typeof params)['schema'];

const answer = (delay: number, fail: boolean) =>
  new Promise<void>((resolve, reject) => setTimeout(fail ? reject : resolve, delay));

function Experiment({ values }: ComponentProps<Schema>) {
  return (
    <div className="grid size-full place-items-center p-6">
      <Subscribe color={values.color} onSubscribe={() => answer(values.delay, values.fail)} />
    </div>
  );
}

export default defineComponent<Schema>(Experiment);
