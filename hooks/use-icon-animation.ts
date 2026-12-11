'use client';

import { useAnimation } from 'motion/react';
import { useImperativeHandle, useRef, type Ref } from 'react';

import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

export interface AnimatedIconHandle {
  startAnimation: () => void;
}

export interface AnimatedIconProps {
  size?: number;
  className?: string;
  ref?: Ref<AnimatedIconHandle>;
}

export function useIconAnimation(ref: Ref<AnimatedIconHandle> | undefined) {
  const controls = useAnimation();
  const still = usePrefersReducedMotion();
  const playing = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      startAnimation: () => {
        if (still || playing.current) return;
        playing.current = true;
        controls.set('normal');
        void controls.start('animate').then(() => {
          playing.current = false;
        });
      },
    }),
    [controls, still],
  );

  return controls;
}
