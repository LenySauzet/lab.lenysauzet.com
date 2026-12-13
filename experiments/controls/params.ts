import { color, defineParams, group, slider } from '@lab/kit';

export const params = defineParams(
  {
    look: group({
      accent: color({ default: '#4f7cff', description: 'The colour of the switch when on, and of the chip.' }),
      radius: slider({
        min: 0,
        max: 28,
        step: 1,
        default: 18,
        description: 'How round the card and its controls are, in pixels.',
      }),
    }),
    spring: group({
      stiffness: slider({
        min: 100,
        max: 900,
        step: 10,
        default: 420,
        description: 'How hard the chip springs back from the edge.',
      }),
      damping: slider({ min: 5, max: 40, step: 1, default: 18, description: 'How quickly its bounce settles.' }),
    }),
  },
  { presets: { Square: { radius: 4 }, Loose: { stiffness: 180, damping: 8 } } },
);
