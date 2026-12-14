import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Ball',
  summary: 'A ball to throw around the stage.',
  description:
    'A placeholder for interface experiments: a ball that stretches with its speed, swells under the pointer and springs back from the edges. Nothing about it has a fixed place, so whatever drives it, a demo included, has to find it first.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
