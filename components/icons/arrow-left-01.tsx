'use client';

import { motion, type Variants } from 'motion/react';

import { useIconAnimation, type AnimatedIconProps } from '@/hooks/use-icon-animation';

const arrowVariants: Variants = {
  normal: { transform: 'translateX(0px) scaleY(1)' },
  animate: {
    transform: [
      'translateX(0px) scaleY(1)',
      'translateX(-2.4px) scaleY(0.9)',
      'translateX(0.45px) scaleY(1.04)',
      'translateX(-0.8px) scaleY(0.97)',
      'translateX(0px) scaleY(1)',
    ],
    transition: { duration: 0.56, ease: [0.23, 1, 0.32, 1] },
  },
};

export function ArrowLeft01Icon({ size = 28, className, ref }: AnimatedIconProps) {
  const controls = useIconAnimation(ref);
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      overflow="visible"
    >
      <motion.path
        d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        variants={arrowVariants}
        animate={controls}
        initial="normal"
        style={{ transformBox: 'view-box', originX: 0.5, originY: 0.5 }}
      />
    </svg>
  );
}
