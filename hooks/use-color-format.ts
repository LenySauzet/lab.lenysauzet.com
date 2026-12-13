'use client';

import { FORMATS } from '@/lib/panel/color';

import { useStored } from './use-stored';

export const useColorFormat = () => useStored('lab:color-format', FORMATS, 'hex');
