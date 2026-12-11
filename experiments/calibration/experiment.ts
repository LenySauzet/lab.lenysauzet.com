import { defineMount } from '@lab/kit';

import type { params } from './params';

export default defineMount<typeof params.schema>(({ canvas, size, params: store }) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable');
  let { width, height, dpr } = size;

  return {
    engine: 'Canvas 2D',
    resize: (next) => {
      ({ width, height, dpr } = next);
    },
    frame: ({ time }) => {
      const { cells, size: scale, speed, ink, ripple } = store.get();
      const step = Math.max(width, height) / cells;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.fillStyle = '#0b0d12';
      context.fillRect(0, 0, width, height);
      context.fillStyle = ink;
      for (let x = step / 2; x < width; x += step) {
        for (let y = step / 2; y < height; y += step) {
          const phase = ripple ? Math.hypot(x - width / 2, y - height / 2) / step : x / step;
          const radius = (step / 2) * scale * (0.5 + 0.5 * Math.sin(phase * 0.6 - time * speed * 2));
          context.beginPath();
          context.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
          context.fill();
        }
      }
    },
  };
});
