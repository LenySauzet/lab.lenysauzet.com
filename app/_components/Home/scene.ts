import type { Needs } from '@lab/kit';

import { loaded, type Loaded } from '@/lib/experiments/types';
import { MARK } from '@/lib/mark';

const TINT = '#5a78ff';
const DEPTH = 6;

export const homeNeeds: Needs = { gpu: 'webgl2', mobile: true };

export async function loadHome(): Promise<Loaded> {
  const [{ specimen }, { extrude }, { specimenParams }] = await Promise.all([
    import('@lab/specimen/scene'),
    import('@lab/specimen/shapes'),
    import('@lab/specimen/params'),
  ]);
  return loaded(specimen(() => extrude(MARK, DEPTH)), specimenParams(TINT, { edges: false }));
}
