import { Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { OTPInputContext, REGEXP_ONLY_DIGITS, type SlotProps } from 'input-otp';
import { AnimatePresence, motion, useAnimate, useSpring, useTransform, useVelocity } from 'motion/react';
import { useContext, useEffect, useRef, useState } from 'react';

import { InputOTP } from '#components/ui/input-otp';

export interface OneTimeCodeProps {
  length?: number;
  wait?: number;
  onVerify?: (code: string) => Promise<boolean>;
  className?: string;
}

type Status = 'typing' | 'checking' | 'wrong' | 'merging' | 'right';

const SLOT = 48;
const GAP = 8;
const SQUEEZE = 0.72;
const HIDDEN = { opacity: 0, filter: 'blur(6px)', scale: 0.9 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', scale: 1 };
const SPRING = { type: 'spring', duration: 0.45, bounce: 0.2 } as const;
const MERGE = { type: 'spring', duration: 0.35, bounce: 0 } as const;

const HANDOVER = 0.6;

const squeezed = () => new Promise((resolve) => setTimeout(resolve, MERGE.duration * HANDOVER * 1000));

export function OneTimeCode({ length = 4, wait = 30, onVerify, className }: OneTimeCodeProps) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('typing');
  const [restarted, setRestarted] = useState(false);
  const [left, setLeft] = useState(wait);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const input = useRef<HTMLInputElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (left <= 0 || status === 'right') return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, status]);

  const verify = async (value: string) => {
    setStatus('checking');
    const right = (await onVerify?.(value)) ?? true;
    if (!mounted.current) return;
    if (right) {
      setStatus('merging');
      await squeezed();
      if (mounted.current) setStatus('right');
      return;
    }
    setStatus('wrong');
    await animate(scope.current, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.4 });
    if (!mounted.current) return;
    setCode('');
    input.current?.focus();
  };

  const restart = () => {
    setCode('');
    setStatus('typing');
    setLeft(wait);
    setRestarted(true);
  };

  const narrowest = length * SLOT + (length - 1) * GAP - (length - 1) * (SLOT + GAP) * SQUEEZE;

  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      <p role="status" className="sr-only">
        {status === 'right' ? 'Verified' : ''}
      </p>
      <div className="grid h-14 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {status === 'right' ? (
            <motion.div
              key="right"
              initial={{ width: narrowest }}
              animate={{ width: 'auto' }}
              exit={HIDDEN}
              transition={SPRING}
              className="flex h-12 items-center justify-center overflow-hidden rounded-full bg-foreground/[0.07] text-sm text-foreground"
            >
              <motion.span
                initial={HIDDEN}
                animate={SHOWN}
                transition={{ duration: 0.22 }}
                className="flex items-center gap-2 px-5 whitespace-nowrap"
              >
                <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} />
                Verified
              </motion.span>
            </motion.div>
          ) : (
            <motion.div key="code" ref={scope} initial={HIDDEN} animate={SHOWN} exit={{ opacity: 0 }} transition={SPRING}>
              <InputOTP
                ref={input}
                autoFocus={restarted}
                maxLength={length}
                pattern={REGEXP_ONLY_DIGITS}
                value={code}
                disabled={status === 'checking' || status === 'merging'}
                onChange={(value) => {
                  setCode(value);
                  if (status === 'wrong') setStatus('typing');
                }}
                onComplete={verify}
                aria-label="One-time code"
                containerClassName="has-disabled:opacity-100"
              >
                <Slots status={status} />
              </InputOTP>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex h-8 items-center text-xs text-muted-foreground">
        <AnimatePresence mode="popLayout" initial={false}>
          {status === 'wrong' ? (
            <motion.p key="wrong" aria-live="polite" initial={HIDDEN} animate={SHOWN} exit={HIDDEN} className="text-destructive">
              That code is not right
            </motion.p>
          ) : (
            <motion.button
              key="again"
              type="button"
              disabled={status !== 'right' && left > 0}
              onClick={restart}
              initial={HIDDEN}
              animate={SHOWN}
              exit={HIDDEN}
              className="h-8 rounded-full px-3 tabular-nums outline-none transition-[color,scale] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:pointer-events-none disabled:opacity-60"
            >
              {status === 'right' ? 'Start over' : left > 0 ? `Resend in 0:${String(left).padStart(2, '0')}` : 'Resend code'}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Slots({ status }: { status: Status }) {
  const { slots } = useContext(OTPInputContext);
  const middle = (slots.length - 1) / 2;
  const merging = status === 'merging';
  return (
    <div className="relative flex" style={{ gap: GAP }}>
      {slots.map((slot, index) => (
        <motion.div key={index} animate={{ x: merging ? (middle - index) * (SLOT + GAP) * SQUEEZE : 0 }} transition={MERGE}>
          <Slot {...slot} status={status} />
        </motion.div>
      ))}
      <Caret at={slots.findIndex((slot) => slot.hasFakeCaret)} />
    </div>
  );
}

function Caret({ at }: { at: number }) {
  const target = Math.max(at, 0) * (SLOT + GAP) + SLOT / 2 - 1;
  const x = useSpring(target, { stiffness: 640, damping: 44 });
  const scaleX = useTransform(useVelocity(x), (speed) => 1 + Math.min(Math.abs(speed) / 90, 12));

  useEffect(() => x.set(target), [target, x]);

  return (
    <motion.span
      aria-hidden
      style={{ x, scaleX }}
      className={cn('pointer-events-none absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2', at < 0 && 'invisible')}
    >
      <span
        key={at}
        className="block size-full animate-caret-blink rounded-full bg-foreground [animation-delay:0.4s] motion-reduce:animate-none"
      />
    </motion.span>
  );
}

interface SlotViewProps extends SlotProps {
  status: Status;
}

function Slot({ char, isActive, status }: SlotViewProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    if (char) void animate(scope.current, { scale: [1, 1.08, 1] }, { duration: 0.28, ease: 'easeOut' });
  }, [char, animate, scope]);

  return (
    <div
      ref={scope}
      data-active={isActive || undefined}
      style={{ width: SLOT, height: SLOT }}
      className="relative grid place-items-center rounded-xl bg-[color-mix(in_oklab,var(--color-foreground)_7%,var(--color-background))] text-lg text-foreground transition-shadow duration-200 data-active:shadow-[inset_0_0_0_1px] data-active:shadow-foreground/20"
    >
      <AnimatePresence initial={false}>
        {char && status !== 'merging' && (
          <motion.span
            key={char}
            initial={{ opacity: 0, filter: 'blur(6px)', y: 6 }}
            animate={{ opacity: status === 'checking' ? 0.5 : 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.22 }}
            className={cn('absolute transition-colors', status === 'wrong' && 'text-destructive')}
          >
            {char}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
