export interface Layer<T> {
  entry: T;
  ready: boolean;
}

export function pointAt<T>(layers: Layer<T>[], pointed: T | undefined): Layer<T>[] {
  if (!pointed) return layers.some((layer) => layer.ready) ? layers : layers.length ? [] : layers;
  if (layers.at(-1)?.entry === pointed) return layers;
  const ready = layers.find((layer) => layer.entry === pointed)?.ready ?? false;
  const behind = layers.filter((layer) => layer.ready && layer.entry !== pointed).slice(-1);
  return [...behind, { entry: pointed, ready }];
}

export function readyAt<T>(layers: Layer<T>[], entry: T): Layer<T>[] {
  const at = layers.findIndex((layer) => layer.entry === entry);
  return at === -1 ? layers : [{ entry, ready: true }, ...layers.slice(at + 1)];
}
