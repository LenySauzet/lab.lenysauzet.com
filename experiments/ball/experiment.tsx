import { defineComponent, type ComponentProps } from '@lab/react';

import { Ball } from './ball';
import type { params } from './params';

type Schema = (typeof params)['schema'];

function Experiment({ values }: ComponentProps<Schema>) {
  return <Ball {...values} />;
}

export default defineComponent<Schema>(Experiment);
