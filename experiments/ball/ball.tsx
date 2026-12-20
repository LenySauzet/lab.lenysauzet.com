import { cn } from 'cn';
import { motion, useMotionValue, useSpring, useTransform, useVelocity, type MotionValue } from 'motion/react';
import { useEffect, useRef, type PointerEvent } from 'react';

export interface BallProps {
  size?: number;
  stretch?: number;
  give?: number;
  grip?: number;
  className?: string;
}

const FOLLOW = { stiffness: 320, damping: 24, mass: 0.8 };
const JELLY = { stiffness: 260, damping: 11 };
const FAST = 2200;
const MOVING = 40;

const resist = (value: number, limit: number, give: number) =>
  Math.abs(value) <= limit ? value : Math.sign(value) * (limit + (Math.abs(value) - limit) * give);

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

interface Grab {
  pointer: { x: number; y: number };
  from: { x: number; y: number };
  limit: { x: number; y: number };
}

function useHeading(vx: MotionValue<number>, vy: MotionValue<number>) {
  const heading = useRef(0);
  return useTransform(() => {
    if (Math.hypot(vx.get(), vy.get()) > MOVING) heading.current = (Math.atan2(vy.get(), vx.get()) * 180) / Math.PI;
    return heading.current;
  });
}

export function Ball({ size = 56, stretch = 0.5, give = 0.2, grip = 0.5, className }: BallProps) {
  const bounds = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab>(null);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, FOLLOW);
  const y = useSpring(targetY, FOLLOW);
  const vx = useVelocity(x);
  const vy = useVelocity(y);

  const angle = useHeading(vx, vy);
  const pull = useSpring(
    useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / FAST, 1) * stretch),
    JELLY,
  );
  const scaleX = useTransform(pull, (amount) => 1 + amount * 0.45);
  const scaleY = useTransform(pull, (amount) => 1 - amount * 0.25);

  useEffect(() => {
    const area = bounds.current;
    if (!area) return;
    const observer = new ResizeObserver(() => {
      if (grab.current) return;
      targetX.set(clamp(targetX.get(), (area.clientWidth - size) / 2));
      targetY.set(clamp(targetY.get(), (area.clientHeight - size) / 2));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, [size, targetX, targetY]);

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    const area = bounds.current?.getBoundingClientRect();
    if (!area) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = {
      pointer: { x: event.clientX, y: event.clientY },
      from: { x: targetX.get(), y: targetY.get() },
      limit: { x: (area.width - size) / 2, y: (area.height - size) / 2 },
    };
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const held = grab.current;
    if (!held) return;
    targetX.set(resist(held.from.x + event.clientX - held.pointer.x, held.limit.x, give));
    targetY.set(resist(held.from.y + event.clientY - held.pointer.y, held.limit.y, give));
  };

  const release = () => {
    const held = grab.current;
    if (!held) return;
    grab.current = null;
    targetX.set(clamp(targetX.get(), held.limit.x));
    targetY.set(clamp(targetY.get(), held.limit.y));
  };

  return (
    <div ref={bounds} className={cn('grid size-full place-items-center', className)}>
      <motion.div
        role="img"
        aria-label="Ball"
        onPointerDown={hold}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        style={{ x, y, width: size, height: size }}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <motion.div
          whileHover={{ scale: 1 + 0.06 * grip }}
          whileTap={{ scale: 1 - 0.08 * grip }}
          transition={{ type: 'spring', stiffness: 500, damping: 18, mass: 0.6 }}
          className="size-full"
        >
          <motion.div style={{ rotate: angle }} className="size-full">
            <motion.div style={{ scaleX, scaleY }} className="size-full rounded-full bg-foreground/10" />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
