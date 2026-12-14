import { color, defineParams, slider } from '@lab/kit';

export const params = defineParams({
  color: color({ default: '#5b7cfa', description: 'The colour of the handle and of the trail it leaves.' }),
  threshold: slider({
    min: 0.5,
    max: 0.98,
    step: 0.01,
    default: 0.8,
    description: 'How far along the track a release confirms, rather than springing back.',
  }),
  hold: slider({
    min: 600,
    max: 4000,
    step: 100,
    default: 1800,
    description: 'How long it stays confirmed before resetting, in milliseconds.',
  }),
});
