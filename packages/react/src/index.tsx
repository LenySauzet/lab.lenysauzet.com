import { defineView, type ParamStore, type Schema, type Values } from '@lab/kit';
import { MotionConfig } from 'motion/react';
import { useSyncExternalStore, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

export interface ComponentProps<S extends Schema> {
  values: Values<S>;
  surface: HTMLElement;
}

interface BoundProps<S extends Schema> {
  params: ParamStore<S>;
  surface: HTMLElement;
  Component: ComponentType<ComponentProps<S>>;
}

function Bound<S extends Schema>({ params, surface, Component }: BoundProps<S>) {
  const values = useSyncExternalStore(params.subscribe, () => params.get());
  return (
    <MotionConfig reducedMotion="user">
      <Component values={values} surface={surface} />
    </MotionConfig>
  );
}

export const defineComponent = <S extends Schema>(Component: ComponentType<ComponentProps<S>>) =>
  defineView<S>(({ root, params }) => {
    const react = createRoot(root);
    react.render(<Bound params={params} surface={root} Component={Component} />);
    // The stage disposes inside a React commit, where a synchronous unmount is refused.
    return { engine: 'React', dispose: () => queueMicrotask(() => react.unmount()) };
  });
