'use client';

import { motion, type Variants } from 'motion/react';

import { useIconAnimation, type AnimatedIconProps } from '@/hooks/use-icon-animation';

const KNOB_X = [10, 16, 12];
const ROW_Y = [5, 12, 19];
const GAP_RIGHT = [true, false, false];
const ROW_OFFSETS = [
  [-0.6, 2, -3, 0.4],
  [0.6, -2, 2, -0.4],
  [0.6, -3.5, 3.5, -0.4],
];

const rowPaths = (row: number, offset: number) => {
  const x = KNOB_X[row] + offset;
  const y = ROW_Y[row];
  const leftEnd = GAP_RIGHT[row] ? x : x - 3;
  const rightStart = GAP_RIGHT[row] ? x + 3 : x;
  return [`M4 ${y}L${leftEnd} ${y}`, `M${x} ${y - 3}L${x} ${y + 3}`, `M${rightStart} ${y}L20 ${y}`];
};

const PARTS = ROW_Y.flatMap((_, row) => [0, 1, 2].map((part) => ({ row, part })));

const sliderVariants: Variants = {
  normal: ({ row, part }: { row: number; part: number }) => ({ d: rowPaths(row, 0)[part] }),
  animate: ({ row, part }: { row: number; part: number }) => ({
    d: [rowPaths(row, 0)[part], ...ROW_OFFSETS[row].map((offset) => rowPaths(row, offset)[part]), rowPaths(row, 0)[part]],
    transition: { duration: 1, delay: row === 0 ? 0 : 0.05, times: [0, 0.12, 0.4, 0.7, 0.86, 1], ease: 'easeInOut' },
  }),
};

export function SlidersHorizontalIcon({ size = 28, className, ref }: AnimatedIconProps) {
  const controls = useIconAnimation(ref);
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" overflow="visible">
      {PARTS.map(({ row, part }) => (
        <motion.path
          key={`${row}-${part}`}
          d={rowPaths(row, 0)[part]}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.5"
          variants={sliderVariants}
          custom={{ row, part }}
          animate={controls}
          initial="normal"
        />
      ))}
    </svg>
  );
}
