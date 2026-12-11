import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Calibration',
  summary: 'A test card that exercises every part of the Lab.',
  description:
    'A grid of dots driven by a travelling wave. It exists to prove the stage, the address, the index and the info panel before the first real experiment arrives.',
  date: '2026-12-11',
  collection: 'procedural',
  stack: ['Canvas 2D'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'dark' },
  draft: true,
});
