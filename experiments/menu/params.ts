import { defineParams, select, slider } from '@lab/kit';

export const params = defineParams({
  side: select({
    options: ['bottom', 'right', 'top', 'left'],
    default: 'bottom',
    description: 'Which side of its button a menu opens on, when there is room.',
  }),
  align: select({
    options: ['start', 'center', 'end'],
    default: 'end',
    description: 'Where a menu lines up along that side.',
  }),
  offset: slider({ min: 0, max: 16, step: 1, default: 4, description: 'The gap between a button and its menu, in pixels.' }),
});
