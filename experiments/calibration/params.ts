import { color, defineParams, group, slider, toggle } from '@lab/kit';

export const params = defineParams(
  {
    grid: group({
      cells: slider({ min: 4, max: 48, step: 1, default: 18 }),
      size: slider({ min: 0.1, max: 1, step: 0.01, default: 0.55 }),
    }),
    wave: group({
      speed: slider({ min: 0, max: 4, step: 0.05, default: 1, unit: '×' }),
      ink: color({ default: '#7aa2ff' }),
      ripple: toggle({ default: true }),
    }),
  },
  {
    presets: {
      Dense: { cells: 40, size: 0.8 },
      Calm: { speed: 0.25, ripple: false },
    },
  },
);
