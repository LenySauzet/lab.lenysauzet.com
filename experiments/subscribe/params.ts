import { color, defineParams, slider, toggle } from '@lab/kit';

export const params = defineParams(
  {
    color: color({ default: '#5b7cfa', description: 'The colour of the button and of the field in focus.' }),
    delay: slider({
      min: 200,
      max: 4000,
      step: 100,
      default: 1200,
      description: 'How long the pretend server takes to answer, in milliseconds.',
    }),
    fail: toggle({ default: false, description: 'Has the pretend server refuse, to see the error.' }),
  },
  { presets: { 'Slow network': { delay: 3500 }, Failing: { fail: true } } },
);
