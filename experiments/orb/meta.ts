import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Orb',
  summary: 'An amber sphere with a clear coat.',
  description:
    'A placeholder specimen: one lit shape on a dark stage, there to exercise the index, the thumbnails and this panel until the first real experiment takes its place.',
  date: '2026-10-14',
  collection: 'shaders',
  stack: ['three.js', 'TSL'],
  needs: { gpu: 'webgl2', mobile: true },
  controls: 'panel',
  stage: { tone: 'dark' },
  credits: [{ label: 'Staging after Luis Bizarro', href: 'https://webgpu.toys/' }],
  draft: true,
});
