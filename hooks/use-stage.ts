import type { ParamStore } from '@lab/kit';
import { useEffect } from 'react';
import { create } from 'zustand';

import type { Read } from '@/lib/stage/run';

interface StageState {
  wanted?: string;
  drawn?: string;
  store?: ParamStore;
  engine?: string;
  paused?: boolean;
  capture?: (read: Read) => void;
}

export const useStage = create<StageState>(() => ({}));

export function useWanted(id: string) {
  useEffect(() => useStage.setState({ wanted: id }), [id]);
}
