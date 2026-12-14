import { defineExperiment } from '@lab/kit';

export default defineExperiment({
  title: 'Menu',
  summary: 'A list of files, each with its own menu.',
  description:
    'A placeholder for interface experiments: a menu per row, with a submenu, a checkbox and a destructive action, that renames a file in place, duplicates, pins and deletes it. It exercises a shadcn component inside an experiment, and a menu drawn outside its button yet kept on the stage.',
  date: '2026-12-14',
  collection: 'interface',
  stack: ['React', 'shadcn/ui', 'Radix', 'motion'],
  needs: { gpu: 'none', mobile: true },
  controls: 'panel',
  stage: { tone: 'theme' },
  draft: true,
});
