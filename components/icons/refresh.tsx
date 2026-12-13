'use client';

import { motion, type Variants } from 'motion/react';

import { useIconAnimation, type AnimatedIconProps } from '@/hooks/use-icon-animation';

const spinVariants: Variants = {
  normal: { rotate: 0, transition: { duration: 0.15, ease: 'easeOut' } },
  animate: { rotate: [0, -25, 360], transition: { duration: 0.9, times: [0, 0.2, 1], ease: ['easeIn', 'easeOut'] } },
};

export function RefreshIcon({ size = 28, className, ref }: AnimatedIconProps) {
  const controls = useIconAnimation(ref);
  return (
    <motion.svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      overflow="visible"
      variants={spinVariants}
      animate={controls}
      initial="normal"
    >
      <path
        d="M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </motion.svg>
  );
}
