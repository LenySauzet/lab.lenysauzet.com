import type { AnyValues } from './params';

export const COLLECTIONS = ['shaders', 'particles', 'simulation', 'procedural', 'interface'] as const;

export type Collection = (typeof COLLECTIONS)[number];
export type Tone = 'dark' | 'light';

export interface Needs {
  gpu: 'none' | 'webgl2' | 'webgpu';
  mobile: boolean;
  pointer?: boolean;
  audio?: 'output' | 'input';
}

export interface Credit {
  label: string;
  href: string;
}

export interface ExperimentMeta<V extends AnyValues = AnyValues> {
  title: string;
  summary: string;
  description: string;
  date: string;
  updated?: string;
  collection: Collection;
  stack: readonly string[];
  needs: Needs;
  controls: 'panel' | 'inline' | 'none';
  stage: { tone: Tone | 'theme' | ((values: V) => Tone) };
  links?: { post?: string; project?: string };
  credits?: readonly Credit[];
  draft?: boolean;
  formerly?: readonly string[];
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function isDay(text: string): boolean {
  return DAY.test(text) && new Date(`${text}T00:00:00Z`).toISOString().startsWith(text);
}

export function defineExperiment<V extends AnyValues = AnyValues>(
  meta: ExperimentMeta<V>,
): ExperimentMeta<V> {
  if (!isDay(meta.date)) throw new Error(`"${meta.title}": date "${meta.date}" is not YYYY-MM-DD`);
  if (meta.updated !== undefined) {
    if (!isDay(meta.updated)) throw new Error(`"${meta.title}": updated "${meta.updated}" is not YYYY-MM-DD`);
    if (meta.updated < meta.date) throw new Error(`"${meta.title}": updated before it was made`);
  }
  if (!COLLECTIONS.includes(meta.collection)) {
    throw new Error(`"${meta.title}": unknown collection "${meta.collection}"`);
  }
  return meta;
}

export function toneOf<V extends AnyValues>(meta: ExperimentMeta<V>, values?: V): Tone | 'theme' {
  const { tone } = meta.stage;
  if (typeof tone !== 'function') return tone;
  return values ? tone(values) : 'theme';
}
