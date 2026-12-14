import { color, defineParams, slider } from '@lab/kit';

export const params = defineParams(
  {
    color: color({ default: '#5b7cfa', description: 'The colour of the ball.' }),
    size: slider({ min: 40, max: 180, step: 1, default: 96, description: 'Its diameter, in pixels.' }),
    stretch: slider({
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.5,
      description: 'How far it stretches along the way it moves, and squashes across it, the faster it goes.',
    }),
    give: slider({
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.2,
      description: 'How far it follows past the edge of the stage before springing back.',
    }),
    grip: slider({
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.5,
      description: 'How much it swells under the pointer and gives under a press.',
    }),
  },
  { presets: { Rubber: { stretch: 1, give: 0.6, grip: 1 }, Marble: { stretch: 0.1, give: 0, grip: 0.2, size: 56 } } },
);
