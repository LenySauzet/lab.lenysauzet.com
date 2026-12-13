import { create } from 'zustand';

interface LoupeState {
  settle?: (hex: string | undefined) => void;
}

export const useLoupe = create<LoupeState>(() => ({}));

export function pickFromStage() {
  useLoupe.getState().settle?.(undefined);
  return new Promise<string | undefined>((resolve) =>
    useLoupe.setState({
      settle: (hex) => {
        useLoupe.setState({ settle: undefined });
        resolve(hex);
      },
    }),
  );
}
