import { Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { useEffect, useState } from 'react';

import { InputOTP, InputOTPGroup, InputOTPSlot } from '#components/ui/input-otp';

export interface OneTimeCodeProps {
  length?: number;
  wait?: number;
  onVerify?: (code: string) => Promise<boolean>;
  className?: string;
}

type Status = 'typing' | 'checking' | 'wrong' | 'right';

const HIDDEN = { opacity: 0, filter: 'blur(6px)', scale: 0.9 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', scale: 1 };
const SPRING = { type: 'spring', duration: 0.45, bounce: 0.2 } as const;

export function OneTimeCode({ length = 4, wait = 30, onVerify, className }: OneTimeCodeProps) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('typing');
  const [restarted, setRestarted] = useState(false);
  const [left, setLeft] = useState(wait);
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    if (left <= 0 || status === 'right') return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, status]);

  const verify = async (value: string) => {
    setStatus('checking');
    const right = (await onVerify?.(value)) ?? true;
    if (right) return setStatus('right');
    setStatus('wrong');
    await animate(scope.current, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.4 });
    setCode('');
  };

  const restart = () => {
    setCode('');
    setStatus('typing');
    setLeft(wait);
    setRestarted(true);
  };

  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      <div className="grid h-14 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {status === 'right' ? (
            <motion.div
              key="right"
              initial={HIDDEN}
              animate={SHOWN}
              exit={HIDDEN}
              transition={SPRING}
              role="status"
              className="flex h-12 items-center gap-2 rounded-full bg-foreground/[0.07] px-5 text-sm text-foreground"
            >
              <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} />
              Verified
            </motion.div>
          ) : (
            <motion.div key="code" ref={scope} initial={HIDDEN} animate={SHOWN} exit={HIDDEN} transition={SPRING}>
              <InputOTP
                data-demo="code"
                autoFocus={restarted}
                maxLength={length}
                pattern={REGEXP_ONLY_DIGITS}
                value={code}
                disabled={status === 'checking'}
                onChange={(value) => {
                  setCode(value);
                  if (status === 'wrong') setStatus('typing');
                }}
                onComplete={verify}
                aria-label="One-time code"
                containerClassName="has-disabled:opacity-100"
              >
                <InputOTPGroup className="gap-2">
                  {Array.from({ length }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      aria-invalid={status === 'wrong' || undefined}
                      className={cn(
                        'size-12 rounded-xl border-0 bg-foreground/[0.07] text-lg shadow-none transition-[background-color,color,box-shadow,opacity] duration-200 first:rounded-xl last:rounded-xl dark:bg-foreground/[0.07] data-[active=true]:ring-1 data-[active=true]:ring-foreground/25 aria-invalid:text-destructive data-[active=true]:aria-invalid:ring-destructive/40',
                        status === 'checking' && 'animate-pulse',
                      )}
                    />
                  ))}
                </InputOTPGroup>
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
