import { cn } from 'cn';
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import { useRef } from 'react';

export interface BallProps {
  size?: number;
  stretch?: number;
  give?: number;
  grip?: number;
  className?: string;
}

const FAST = 1800;
const MOVING = 40;

export function Ball({ size = 56, stretch = 0.5, give = 0.2, grip = 0.5, className }: BallProps) {
  const bounds = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  const vy = useVelocity(y);

  const heading = useRef(0);
  const angle = useTransform(() => {
    if (Math.hypot(vx.get(), vy.get()) > MOVING) heading.current = (Math.atan2(vy.get(), vx.get()) * 180) / Math.PI;
    return heading.current;
  });
  const pull = useSpring(
    useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / FAST, 1) * stretch),
    { stiffness: 300, damping: 24 },
  );
  const scaleX = useTransform(pull, (amount) => 1 + amount * 0.4);
  const scaleY = useTransform(pull, (amount) => 1 - amount * 0.22);

  return (
    <div ref={bounds} className={cn('grid size-full place-items-center', className)}>
      <motion.div
        data-demo="ball"
        drag
        dragConstraints={bounds}
        dragElastic={give}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 380, bounceDamping: 24 }}
        whileHover={{ scale: 1 + 0.06 * grip }}
        whileTap={{ scale: 1 - 0.08 * grip }}
        transition={{ type: 'spring', stiffness: 500, damping: 20, mass: 0.6 }}
        style={{ x, y, width: size, height: size }}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <motion.div style={{ rotate: angle }} className="size-full">
          <motion.div style={{ scaleX, scaleY }} className="size-full rounded-full bg-foreground/10" />
        </motion.div>
      </motion.div>
    </div>
  );
}
