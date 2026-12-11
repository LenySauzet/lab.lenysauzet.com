import type { ParamStore } from '@lab/kit';
import { create } from 'zustand';

interface CurrentState {
  store?: ParamStore;
  engine?: string;
}

export const useCurrent = create<CurrentState>(() => ({}));
