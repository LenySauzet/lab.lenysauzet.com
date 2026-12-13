'use client';

import { motion, type Variants } from 'motion/react';

import { useIconAnimation, type AnimatedIconProps } from '@/hooks/use-icon-animation';

const searchVariants: Variants = {
  normal: { transform: 'translate(0px, 0px) rotate(0deg) scale(1)' },
  animate: {
    transform: [
      'translate(0px, 0px) rotate(0deg) scale(1)',
      'translate(1.25px, -0.55px) rotate(14deg) scale(0.78)',
      'translate(0.4px, -0.8px) rotate(6deg) scale(0.76)',
      'translate(-0.65px, 0.25px) rotate(-8deg) scale(0.8)',
      'translate(-0.15px, 0.1px) rotate(-2.5deg) scale(1.08)',
      'translate(0px, 0px) rotate(0deg) scale(1)',
    ],
    transition: {
      duration: 1.24,
      times: [0, 0.32, 0.48, 0.64, 0.84, 1],
      ease: [[0.77, 0, 0.175, 1], 'linear', 'linear', [0.77, 0, 0.175, 1], [0.23, 1, 0.32, 1]],
    },
  },
};

export function Search01Icon({ size = 28, className, ref }: AnimatedIconProps) {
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
      variants={searchVariants}
      animate={controls}
      initial="normal"
    >
      <path d="M17 17L21 21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      <path
        d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </motion.svg>
  );
}
