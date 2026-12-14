import { defineDemo } from '@lab/kit';

const ball = { role: 'img', name: 'Ball' };

export default defineDemo([
  { move: ball },
  { wait: 300 },
  { drag: ball, to: { dx: 220, dy: -120 } },
  { wait: 700 },
  { drag: ball, to: { dx: -420, dy: 80 } },
  { wait: 700 },
  { drag: ball, to: { x: 0.5, y: 0.5 } },
  { wait: 900 },
]);
