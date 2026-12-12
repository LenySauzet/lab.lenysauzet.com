import { color, defineParams, group, slider, toggle } from '@lab/kit';

export const specimenParams = (tint: string, { edges = true, glow = 1 } = {}) =>
  defineParams(
    {
      light: group({
        tint: color({ default: tint, description: 'The colour of the object, its light and its outline.' }),
        glow: slider({ min: 0, max: 2, step: 0.05, default: glow, description: 'How strongly the object lights itself and blooms.' }),
        edges: toggle({ default: edges, description: 'Draws the outline of every face.' }),
      }),
      lens: group({
        blur: slider({ min: 0, max: 1, step: 0.01, default: 0.5, description: 'The depth of field: what lies behind the focus blurs.' }),
        grain: slider({ min: 0, max: 1, step: 0.01, default: 0.4, description: 'Film grain over the whole frame.' }),
      }),
      motion: group({
        parallax: toggle({ default: true, description: 'The camera follows the pointer.' }),
        sway: slider({ min: 1, max: 5, step: 1, default: 3, description: 'How far the camera follows the pointer.' }),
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
