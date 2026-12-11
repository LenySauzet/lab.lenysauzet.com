import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Knot',
  summary: 'A torus knot in magenta.',
  description:
    'A placeholder specimen: one lit shape on a dark stage, there to exercise the index, the thumbnails and this panel until the first real experiment takes its place.',
  date: '2026-06-30',
  collection: 'procedural',
  stack: ['three.js', 'TSL'],
  needs: { gpu: 'webgl2', mobile: true },
  controls: 'panel',
  stage: { tone: 'dark' },
  credits: [{ label: 'Staging after Luis Bizarro', href: 'https://webgpu.toys/' }],
  draft: true,
});
