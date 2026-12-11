import { defineExperiment } from '@lab/kit';
import { paleStage } from '@lab/specimen/stage';

export default defineExperiment({
  title: 'Porcelain',
  summary: 'A porcelain sphere on a pale ground.',
  description:
    'A placeholder specimen: one lit shape on a pale stage, there to exercise the index, the thumbnails and this panel until the first real experiment takes its place.',
  date: '2026-03-28',
  collection: 'shaders',
  stack: ['three.js', 'TSL'],
  needs: { gpu: 'webgl2', mobile: true },
  controls: 'panel',
  stage: paleStage,
  credits: [{ label: 'Staging after Luis Bizarro', href: 'https://webgpu.toys/' }],
  draft: true,
});
