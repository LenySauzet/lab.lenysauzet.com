import { defineView, type ParamStore, type Schema, type Values } from '@lab/kit';
import { useSyncExternalStore, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

export interface ComponentProps<S extends Schema> {
  values: Values<S>;
  params: ParamStore<S>;
}

interface BoundProps<S extends Schema> {
  params: ParamStore<S>;
  Component: ComponentType<ComponentProps<S>>;
}

function Bound<S extends Schema>({ params, Component }: BoundProps<S>) {
  const values = useSyncExternalStore(params.subscribe, () => params.get());
  return <Component values={values} params={params} />;
}

export const defineComponent = <S extends Schema>(Component: ComponentType<ComponentProps<S>>) =>
  defineView<S>(({ root, params }) => {
    const react = createRoot(root);
    react.render(<Bound params={params} Component={Component} />);
    // The stage disposes inside a React commit, where a synchronous unmount is refused.
    return { engine: 'React', dispose: () => queueMicrotask(() => react.unmount()) };
  });
