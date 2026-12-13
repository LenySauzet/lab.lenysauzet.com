'use client';

import { useRef, type ComponentType } from 'react';

import type { AnimatedIconHandle, AnimatedIconProps } from './use-icon-animation';

export function useGlyph(Icon: ComponentType<AnimatedIconProps>, size = 18) {
  const handle = useRef<AnimatedIconHandle>(null);
  return {
    glyph: <Icon ref={handle} size={size} />,
    play: () => handle.current?.startAnimation(),
  };
}
