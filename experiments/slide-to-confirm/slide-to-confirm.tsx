import { ArrowRight02Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

export interface SlideToConfirmProps {
  label?: string;
  confirmed?: string;
  threshold?: number;
  color?: string;
  resetAfter?: number;
  onConfirm?: () => void;
  className?: string;
}

const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;
const HIDDEN = { opacity: 0, filter: 'blur(4px)', scale: 0.6 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', scale: 1 };

const fromKeyboard = (event: MouseEvent) => event.detail === 0;

export function SlideToConfirm({
  label = 'Slide to confirm',
  confirmed = 'Confirmed',
  threshold = 0.8,
  color = '#5b7cfa',
  resetAfter,
  onConfirm,
  className,
}: SlideToConfirmProps) {
  const rail = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const travel = () => (rail.current?.clientWidth ?? 0) - (handle.current?.offsetWidth ?? 0);
  const progress = useTransform(() => x.get() / Math.max(travel(), 1));
  const hint = useTransform(progress, [0, 0.6], [1, 0]);
  const fill = useTransform(() => x.get() + (handle.current?.offsetWidth ?? 0));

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
    <div
      style={{ '--slide': color } as CSSProperties}
      className={cn('relative h-14 w-72 select-none rounded-full bg-foreground/[0.06]', className)}
    >
      <motion.span
        aria-hidden
        style={{ opacity: hint }}
        animate={still ? undefined : { backgroundPositionX: ['100%', '-150%'] }}
        transition={{ duration: 2.4, ease: 'linear', repeat: Infinity }}
        className="pointer-events-none absolute inset-0 grid place-items-center bg-[linear-gradient(110deg,var(--color-muted-foreground)_40%,var(--color-foreground)_50%,var(--color-muted-foreground)_60%)] bg-size-[250%_100%] bg-clip-text pl-10 text-sm text-transparent"
      >
        {label}
      </motion.span>
      <AnimatePresence>
        {done && (
          <motion.span
            initial={HIDDEN}
            animate={SHOWN}
            exit={HIDDEN}
            className="pointer-events-none absolute inset-0 grid place-items-center pr-10 text-sm text-foreground"
          >
            {confirmed}
          </motion.span>
        )}
      </AnimatePresence>
      <div ref={rail} className="absolute inset-1">
        <motion.div aria-hidden style={{ width: fill }} className="absolute inset-y-0 left-0 rounded-full bg-[var(--slide)]/20" />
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
          whileTap={{ scale: 0.94 }}
          style={{ x }}
          className="relative grid size-12 cursor-grab place-items-center rounded-full bg-[var(--slide)] text-white shadow-[0_6px_16px_-6px_var(--slide)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:cursor-grabbing disabled:cursor-default"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={done ? 'done' : 'arrow'} initial={HIDDEN} animate={SHOWN} exit={HIDDEN}>
              <HugeiconsIcon icon={done ? Tick02Icon : ArrowRight02Icon} size={20} strokeWidth={2} />
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
