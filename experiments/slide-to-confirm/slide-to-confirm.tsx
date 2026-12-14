import { ArrowRight02Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';

export interface SlideToConfirmProps {
  label?: string;
  confirmed?: string;
  threshold?: number;
  resetAfter?: number;
  onConfirm?: () => void;
  className?: string;
}

const SPRING = { type: 'spring', stiffness: 420, damping: 36 } as const;
const HIDDEN = { opacity: 0, filter: 'blur(4px)', scale: 0.9 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', scale: 1 };

const fromKeyboard = (event: MouseEvent) => event.detail === 0;

export function SlideToConfirm({
  label = 'Slide to confirm',
  confirmed = 'Confirmed',
  threshold = 0.8,
  resetAfter,
  onConfirm,
  className,
}: SlideToConfirmProps) {
  const rail = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  const x = useMotionValue(0);
  const travel = () => (rail.current?.clientWidth ?? 0) - (handle.current?.offsetWidth ?? 0);
  const progress = useTransform(() => x.get() / Math.max(travel(), 1));
  const arrow = useTransform(progress, [0.6, 0.95], [1, 0]);
  const width = useTransform(() => x.get() + (handle.current?.offsetWidth ?? 0));

  const confirm = () => {
    setDone(true);
    void animate(x, travel(), SPRING);
    onConfirm?.();
  };

  useEffect(() => {
    if (!done || resetAfter === undefined) return;
    const timer = setTimeout(() => {
      setDone(false);
      void animate(x, 0, SPRING);
    }, resetAfter);
    return () => clearTimeout(timer);
  }, [done, resetAfter, x]);

  return (
    <div className={cn('relative h-14 w-72 rounded-full bg-foreground/[0.07] select-none', className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center pl-12 text-sm text-muted-foreground"
      >
        {label}
      </span>
      <div ref={rail} className="absolute inset-1">
        <motion.div aria-hidden style={{ width }} className="absolute inset-y-0 left-0 rounded-full bg-foreground" />
        <AnimatePresence>
          {done && (
            <motion.span
              initial={HIDDEN}
              animate={SHOWN}
              exit={HIDDEN}
              className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 text-sm font-medium text-background"
            >
              <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} />
              {confirmed}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.button
          ref={handle}
          type="button"
          data-demo="handle"
          aria-label={done ? confirmed : label}
          disabled={done}
          drag={done ? false : 'x'}
          dragConstraints={rail}
          dragElastic={0.04}
          dragMomentum={false}
          onDragEnd={() => (progress.get() >= threshold ? confirm() : void animate(x, 0, SPRING))}
          onClick={(event) => fromKeyboard(event) && confirm()}
          style={{ x }}
          className="relative grid size-12 cursor-grab place-items-center rounded-full text-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:cursor-grabbing disabled:cursor-default"
        >
          <motion.span style={{ opacity: done ? 0 : arrow }}>
            <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2} />
          </motion.span>
        </motion.button>
      </div>
    </div>
  );
}
