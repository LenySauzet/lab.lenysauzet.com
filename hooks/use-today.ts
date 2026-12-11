'use client';

import { useSyncExternalStore } from 'react';

const unsubscribed = () => () => {};
const todayOf = () => new Date().toISOString().slice(0, 10);

export const useToday = () => useSyncExternalStore(unsubscribed, todayOf, () => undefined);
