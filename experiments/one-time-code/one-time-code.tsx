import { Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '#components/ui/input-otp';

export interface OneTimeCodeProps {
  color?: string;
  wait?: number;
  onVerify?: (code: string) => Promise<boolean>;
  className?: string;
}

type Status = 'typing' | 'checking' | 'wrong' | 'right';

const LENGTH = 6;
const HIDDEN = { opacity: 0, filter: 'blur(4px)', y: 4 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', y: 0 };

const NOTES: Record<Status, string> = {
  typing: 'Enter the code we sent you.',
  checking: 'Checking…',
  wrong: 'That code is not right.',
  right: 'Verified',
};

export function OneTimeCode({ color = '#5b7cfa', wait = 30, onVerify, className }: OneTimeCodeProps) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('typing');
  const [left, setLeft] = useState(wait);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const input = useRef<HTMLInputElement>(null);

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
    input.current?.focus();
  };

  const restart = () => {
    setCode('');
    setStatus('typing');
    setLeft(wait);
    input.current?.focus();
  };

  const slot = (index: number) => (
    <InputOTPSlot
      key={index}
      index={index}
      aria-invalid={status === 'wrong' || undefined}
      className={cn(
        'size-12 text-lg transition-[border-color,background-color,color,box-shadow] duration-300 data-[active=true]:border-[var(--code)] data-[active=true]:ring-[var(--code)]/30',
        status === 'checking' && 'animate-pulse',
        status === 'right' && 'border-[var(--code)]/50 bg-[var(--code)]/10 text-[var(--code)]',
      )}
    />
  );

  return (
    <div style={{ '--code': color } as CSSProperties} className={cn('flex flex-col items-center gap-4', className)}>
      <div ref={scope}>
        <InputOTP
          ref={input}
          data-demo="code"
          maxLength={LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          disabled={status === 'checking'}
          readOnly={status === 'right'}
          onChange={(value) => {
            setCode(value);
            if (status === 'wrong') setStatus('typing');
          }}
          onComplete={verify}
          aria-label="One-time code"
        >
          <InputOTPGroup>{[0, 1, 2].map(slot)}</InputOTPGroup>
          <InputOTPSeparator className="px-1 text-muted-foreground" />
          <InputOTPGroup>{[3, 4, 5].map(slot)}</InputOTPGroup>
        </InputOTP>
      </div>
      <div className="flex h-5 items-center text-sm">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={status}
            aria-live="polite"
            initial={HIDDEN}
            animate={SHOWN}
            exit={HIDDEN}
            className={cn(
              'flex items-center gap-1.5',
              status === 'wrong' ? 'text-destructive' : status === 'right' ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {status === 'right' && <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} className="text-[var(--code)]" />}
            {NOTES[status]}
          </motion.p>
        </AnimatePresence>
      </div>
      <button
        type="button"
        disabled={status !== 'right' && left > 0}
        onClick={restart}
        className="h-8 rounded-full px-3 text-xs text-muted-foreground tabular-nums outline-none transition-[color,scale,opacity] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:pointer-events-none disabled:opacity-60"
      >
        {status === 'right' ? 'Start over' : left > 0 ? `Resend in 0:${String(left).padStart(2, '0')}` : 'Resend code'}
      </button>
    </div>
  );
}
