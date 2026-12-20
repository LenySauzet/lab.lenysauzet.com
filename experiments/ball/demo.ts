import { defineDemo } from '@lab/kit';

const ball = { role: 'img', name: 'Ball' };

export default defineDemo({
  steps: [
    { move: ball },
    { wait: 300 },
    { drag: ball, to: { x: 0.68, y: 0.34 } },
    { wait: 700 },
    { drag: ball, to: { x: 0.32, y: 0.62 } },
    { wait: 700 },
    { drag: ball, to: { x: 0.5, y: 0.5 } },
    { wait: 900 },
  ],
});
