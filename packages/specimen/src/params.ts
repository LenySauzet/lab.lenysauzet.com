import { color, defineParams, group, slider, toggle } from '@lab/kit';

export const specimenParams = (tint: string, { edges = true, glow = 1 } = {}) =>
  defineParams(
    {
      light: group({
        tint: color({ default: tint }),
        glow: slider({ min: 0, max: 2, step: 0.05, default: glow }),
        edges: toggle({ default: edges }),
      }),
      lens: group({
        blur: slider({ min: 0, max: 1, step: 0.01, default: 0.5 }),
        grain: slider({ min: 0, max: 1, step: 0.01, default: 0.4 }),
      }),
      motion: group({
        parallax: toggle({ default: true }),
      }),
    },
    {
      presets: {
        Soft: { glow: 0.6, blur: 0.8, grain: 0.2 },
        Crisp: { glow: 1.4, blur: 0.1, grain: 0.6, edges: true },
      },
    },
  );

export type SpecimenSchema = ReturnType<typeof specimenParams>['schema'];
