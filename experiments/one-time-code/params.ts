import { color, defineParams, slider } from '@lab/kit';

export const params = defineParams({
  color: color({ default: '#5b7cfa', description: 'The colour of the slot being typed in, and of a verified code.' }),
  delay: slider({
    min: 200,
    max: 3000,
    step: 100,
    default: 900,
    description: 'How long the pretend server takes to check a code, in milliseconds.',
  }),
  wait: slider({
    min: 5,
    max: 60,
    step: 1,
    default: 30,
    description: 'How many seconds before a new code can be asked for.',
  }),
});
