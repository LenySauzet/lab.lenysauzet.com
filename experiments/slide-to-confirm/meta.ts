import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Slide to confirm',
  summary: 'A handle to slide all the way across.',
  description:
    'A placeholder for interface experiments: a confirmation that asks for a deliberate gesture, springing back unless released past its threshold. Enter or Space confirms it from the keyboard.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
