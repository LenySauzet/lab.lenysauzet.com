import { cn } from 'cn';
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import { useRef } from 'react';

export interface BallProps {
  color?: string;
  size?: number;
  stretch?: number;
  give?: number;
  grip?: number;
  className?: string;
}

const FAST = 2400;

export function Ball({ color = '#5b7cfa', size = 96, stretch = 0.5, give = 0.2, grip = 0.5, className }: BallProps) {
  const bounds = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  const vy = useVelocity(y);

  const heading = useRef(0);
  const angle = useTransform(() => {
    if (Math.hypot(vx.get(), vy.get()) > 60) heading.current = (Math.atan2(vy.get(), vx.get()) * 180) / Math.PI;
    return heading.current;
  });
  const pull = useSpring(
    useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / FAST, 1) * stretch),
    { stiffness: 380, damping: 26 },
  );
  const scaleX = useTransform(pull, (amount) => 1 + amount * 0.55);
  const scaleY = useTransform(pull, (amount) => 1 - amount * 0.32);

  return (
    <div ref={bounds} className={cn('grid size-full place-items-center', className)}>
      <motion.div
        data-demo="ball"
        drag
        dragConstraints={bounds}
        dragElastic={give}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 22 }}
        whileHover={{ scale: 1 + 0.06 * grip }}
        whileTap={{ scale: 1 - 0.1 * grip }}
        transition={{ type: 'spring', stiffness: 500, damping: 18, mass: 0.6 }}
        style={{ x, y, width: size, height: size }}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <motion.div
          style={{
            rotate: angle,
            scaleX,
            scaleY,
            background: `radial-gradient(circle at 50% 38%, color-mix(in oklab, ${color}, white 22%), ${color} 62%)`,
            boxShadow: `0 ${size * 0.18}px ${size * 0.4}px -${size * 0.16}px ${color}, inset 0 -${size * 0.08}px ${size * 0.16}px rgb(0 0 0 / 0.18)`,
          }}
          className="size-full rounded-full"
        />
      </motion.div>
    </div>
  );
}
