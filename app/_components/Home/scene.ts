import type { Needs } from '@lab/kit';

import { loaded, type Loaded } from '@/lib/experiments/types';

import { MARK } from './mark';

const TINT = '#5a78ff';
const DEPTH = 6;
const POSE = [0.22, -0.42] as const;

export const homeNeeds: Needs = { gpu: 'webgl2', mobile: true };

export async function loadHome(): Promise<Loaded> {
  const [{ specimen }, { extrude }, { specimenParams }] = await Promise.all([
    import('@lab/specimen/scene'),
    import('@lab/specimen/shapes'),
    import('@lab/specimen/params'),
  ]);
  return loaded(
    specimen(() => extrude(MARK, DEPTH), { pose: POSE }),
    specimenParams(TINT, { edges: false, glow: 0.6 }),
  );
}
