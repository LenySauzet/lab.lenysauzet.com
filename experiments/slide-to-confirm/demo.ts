import { defineDemo } from '@lab/kit';

const handle = { role: 'button', name: 'Slide to confirm' };

export default defineDemo([
  { drag: handle, to: { dx: 120, dy: 0 } },
  { wait: 600 },
  { drag: handle, to: { dx: 250, dy: 0 } },
  { wait: 2400 },
]);
