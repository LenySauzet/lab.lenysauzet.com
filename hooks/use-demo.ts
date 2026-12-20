import { create } from 'zustand';

interface DemoState {
  playing: boolean;
  setPlaying: (playing: boolean) => void;
}

export const useDemo = create<DemoState>((set) => ({
  playing: false,
  setPlaying: (playing) => set({ playing }),
}));
