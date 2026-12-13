import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Controls',
  summary: 'A switch, a draggable chip and a field.',
  description:
    'A placeholder component: three small controls drawn with the DOM rather than a canvas, there to exercise interface experiments, their panel, their recording and their demo until the first real one takes its place.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
