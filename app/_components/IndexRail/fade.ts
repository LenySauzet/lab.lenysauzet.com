const EASED = [1, 0.92, 0.74, 0.46, 0.2, 0.06, 0];

export const fadeRamp = (direction: string, hold: number) =>
  `linear-gradient(${direction}, black 0%, ${EASED.map(
    (alpha, index) => `rgb(0 0 0 / ${alpha}) ${(hold + ((100 - hold) * index) / (EASED.length - 1)).toFixed(2)}%`,
  ).join(', ')})`;
