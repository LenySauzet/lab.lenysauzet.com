import { button, color, defineParams, group, select, slider, toggle, vector2 } from './params';

export const fixture = defineParams(
  {
    count: slider({ min: 0, max: 100, step: 5, default: 50 }),
    speed: slider({ min: 0, max: 2, step: 0.01, default: 0.6 }),
    ink: color({ default: '#F4A261' }),
    veil: color({ default: '#00000080', alpha: true }),
    shape: select({ options: ['sphere', 'torus'], default: 'sphere' }),
    trails: toggle({ default: true }),
    wind: vector2({ min: -1, max: 1, step: 0.1, default: [0.2, 0] }),
    light: group({ glow: slider({ min: 0, max: 1, step: 0.1, default: 0.3 }) }),
    burst: button(),
  },
  { presets: { Spire: { shape: 'torus', glow: 0.8 } } },
);
