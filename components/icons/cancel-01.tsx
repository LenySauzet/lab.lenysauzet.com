'use client';

import { motion, type Variants } from 'motion/react';

import { useIconAnimation, type AnimatedIconProps } from '@/hooks/use-icon-animation';

const STRIKES = ['M18 6L6.00081 17.9992', 'M6 6.00085L17.9992 18'];
const STRIKE_TIMES = [
  [0, 0.05, 0.22, 0.25, 0.34, 0.38, 0.58, 1],
  [0, 0.1, 0.27, 0.3, 0.64, 0.7, 0.9, 1],
];
const SNAP = [0.77, 0, 0.175, 1] as const;

const impactVariants: Variants = {
  normal: { transform: 'translateY(0px) rotate(0deg) scale(1)' },
  animate: {
    transform: [
      'translateY(0px) rotate(0deg) scale(1)',
      'translateY(0px) rotate(0deg) scale(1)',
      'translateY(-0.35px) rotate(0.8deg) scale(1.08)',
      'translateY(0px) rotate(0deg) scale(1)',
    ],
    transition: { duration: 1.04, ease: ['linear', [0.23, 1, 0.32, 1], [0.23, 1, 0.32, 1]], times: [0, 0.78, 0.9, 1] },
  },
};

const strikeVariants: Variants = {
  normal: { pathLength: 1, pathOffset: 0, visibility: 'visible' },
  animate: (i: number) => ({
    pathLength: [1, 1, 0.12, 0, 0, 0.12, 1, 1],
    pathOffset: [0, 0, 0.88, 1, 0, 0, 0, 0],
    visibility: ['visible', 'visible', 'hidden', 'hidden', 'hidden', 'hidden', 'visible', 'visible'],
    transition: {
      duration: 0.9,
      ease: ['linear', SNAP, 'linear', 'linear', 'linear', SNAP, 'linear'],
      times: STRIKE_TIMES[i],
    },
  }),
};

export function Cancel01Icon({ size = 28, className, ref }: AnimatedIconProps) {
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
      variants={impactVariants}
      animate={controls}
      initial="normal"
      style={{ transformBox: 'fill-box' }}
    >
      {STRIKES.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          variants={strikeVariants}
          custom={i}
          animate={controls}
          initial="normal"
        />
      ))}
    </motion.svg>
  );
}
