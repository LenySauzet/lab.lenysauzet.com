import { color, defineParams, group, slider, toggle } from '@lab/kit';

export const specimenParams = (tint: string, { edges = true } = {}) =>
  defineParams({
    light: group({
      tint: color({ default: tint }),
      glow: slider({ min: 0, max: 2, step: 0.05, default: 1 }),
      edges: toggle({ default: edges }),
    }),
    motion: group({
      spin: slider({ min: 0, max: 1, step: 0.01, default: 0.2, unit: 'rad/s' }),
      parallax: toggle({ default: true }),
    }),
  });

export type SpecimenSchema = ReturnType<typeof specimenParams>['schema'];
