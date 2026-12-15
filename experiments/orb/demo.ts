import { defineDemo } from '@lab/kit';

import { params } from './params';

export default defineDemo({
  color: params.defaults.tint,
  steps: [
    { move: { x: 0.3, y: 0.35 } },
    { wait: 500 },
    { move: { x: 0.72, y: 0.3 } },
    { wait: 400 },
    { move: { x: 0.68, y: 0.7 } },
    { wait: 400 },
    { move: { x: 0.34, y: 0.66 } },
    { wait: 500 },
  ],
});
