import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'One-time code',
  summary: 'A code checked as its last digit lands.',
  description:
    'A placeholder for interface experiments: a verification code built on the shadcn input, that checks itself once complete, shakes and clears when wrong, and holds back a new code for a while. Pasting a whole code works too.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'shadcn/ui', 'input-otp', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
