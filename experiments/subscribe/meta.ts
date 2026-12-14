import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Subscribe',
  summary: 'An email field through all its states.',
  description:
    'A placeholder for interface experiments: a sign-up form that checks its address, waits on a pretend server, then thanks or apologises, each state handing over to the next. The panel sets how slow the server is, and whether it refuses.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
