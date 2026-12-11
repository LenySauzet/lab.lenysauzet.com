import {
  normalize,
  sameValue,
  type Actions,
  type AnyValues,
  type Params,
  type Schema,
  type Value,
  type Values,
} from './params';

type Listener<T> = (value: T) => void;

export interface ParamStore<S extends Schema = Schema> {
  readonly params: Params<S>;
  get(): Values<S>;
  get<K extends keyof Values<S>>(key: K): Values<S>[K];
  set(changes: Partial<Values<S>>): void;
  reset(): void;
  applyPreset(name: string): void;
  trigger(action: Actions<S>): void;
  on<K extends keyof Values<S>>(key: K, listener: Listener<Values<S>[K]>): () => void;
  on(action: Actions<S>, listener: () => void): () => void;
  subscribe(listener: Listener<Values<S>>): () => void;
}

export function createParamStore<S extends Schema>(
  params: Params<S>,
  initial: Values<S> = params.defaults,
): ParamStore<S> {
  let state = { ...(initial as AnyValues) };
  const keyed = new Map<string, Set<Listener<never>>>();
  const all = new Set<Listener<Values<S>>>();

  const listen = (key: string, listener: Listener<never>) => {
    const set = keyed.get(key) ?? new Set();
    keyed.set(key, set);
    set.add(listener);
    return () => set.delete(listener);
  };

  const emit = (key: string, value?: Value) => {
    keyed.get(key)?.forEach((listener) => (listener as Listener<Value | undefined>)(value));
  };

  const replace = (next: AnyValues) => {
    const changed = Object.keys(next).filter((key) => !sameValue(next[key], state[key]));
    if (changed.length === 0) return;
    state = { ...next };
    changed.forEach((key) => emit(key, state[key]));
    all.forEach((listener) => listener(state as Values<S>));
  };

  function get(): Values<S>;
  function get<K extends keyof Values<S>>(key: K): Values<S>[K];
  function get(key?: PropertyKey): unknown {
    return key === undefined ? state : state[key as string];
  }

  return {
    params,
    get,
    set(changes) {
      const next = { ...state };
      for (const [key, raw] of Object.entries(changes as Record<string, unknown>)) {
        const control = params.controls.get(key);
        if (!control || control.kind === 'button') continue;
        const value = normalize(control, raw);
        if (value !== undefined) next[key] = value;
      }
      replace(next);
    },
    reset() {
      replace(params.defaults as AnyValues);
    },
    applyPreset(name) {
      if (Object.hasOwn(params.presets, name)) replace(params.presets[name] as AnyValues);
    },
    trigger(action) {
      if (params.controls.get(action)?.kind === 'button') emit(action);
    },
    on(key: string, listener: Listener<never>) {
      return listen(key, listener);
    },
    subscribe(listener) {
      all.add(listener);
      return () => all.delete(listener);
    },
  };
}
