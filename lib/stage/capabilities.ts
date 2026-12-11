import type { Needs } from '@lab/kit';

export type Shortfall = 'gpu' | 'mobile';

const supportsWebGL2 = () => Boolean(document.createElement('canvas').getContext('webgl2'));

async function supportsWebGPU() {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu) return false;
  try {
    return Boolean(await gpu.requestAdapter());
  } catch {
    return false;
  }
}

const onPhone = () => matchMedia('(pointer: coarse) and (max-width: 768px)').matches;

export async function shortfallOf(needs: Needs): Promise<Shortfall | undefined> {
  if (!needs.mobile && onPhone()) return 'mobile';
  if (needs.gpu === 'webgl2' && !supportsWebGL2()) return 'gpu';
  if (needs.gpu === 'webgpu' && !(await supportsWebGPU())) return 'gpu';
  return undefined;
}
