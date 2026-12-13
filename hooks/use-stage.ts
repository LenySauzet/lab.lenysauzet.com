import type { ParamStore } from '@lab/kit';
import { useEffect } from 'react';
import { create } from 'zustand';

interface StageState {
  wanted?: string;
  drawn?: string;
  store?: ParamStore;
  engine?: string;
  paused?: boolean;
}

export const useStage = create<StageState>(() => ({}));

export function useWanted(id: string) {
  useEffect(() => useStage.setState({ wanted: id }), [id]);
}
