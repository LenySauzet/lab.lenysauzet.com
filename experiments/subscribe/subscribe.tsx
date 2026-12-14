import { Loading03Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { useId, useRef, useState, type FormEvent } from 'react';

export interface SubscribeProps {
  onSubscribe?: (email: string) => Promise<void>;
  className?: string;
}

type Status = 'idle' | 'sending' | 'done';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HIDDEN = { opacity: 0, filter: 'blur(4px)', y: 6 };
const SHOWN = { opacity: 1, filter: 'blur(0px)', y: 0 };
const SPRING = { type: 'spring', duration: 0.45, bounce: 0.15 } as const;
const WIDTH = { type: 'spring', duration: 0.5, bounce: 0.1 } as const;
const FADE = { duration: 0.2 };

export function Subscribe({ onSubscribe, className }: SubscribeProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string>();
  const [scope, animate] = useAnimate<HTMLFormElement>();
  const problemId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const sizer = useRef<HTMLSpanElement>(null);

  const resize = (width: number | undefined) => {
    if (button.current && width !== undefined) void animate(button.current, { width }, WIDTH);
  };

  const refuse = (message: string) => {
    setProblem(message);
    void animate(scope.current, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.4 });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status !== 'idle') return;
    if (!EMAIL.test(email)) return refuse('That address looks incomplete.');
    setProblem(undefined);
    setStatus('sending');
    resize(button.current?.offsetHeight);
    try {
      await onSubscribe?.(email);
      setStatus('done');
    } catch {
      setStatus('idle');
      resize(sizer.current?.offsetWidth);
      refuse('Something went wrong. Try again.');
    }
  };

  return (
    <div className={cn('flex w-full max-w-80 flex-col gap-2', className)}>
      <p role="status" className="sr-only">
        {status === 'done' ? 'You are on the list' : ''}
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        {status === 'done' ? (
          <motion.div
            key="done"
            initial={HIDDEN}
            animate={SHOWN}
            exit={HIDDEN}
            transition={SPRING}
            className="flex h-12 items-center justify-between gap-3 rounded-full bg-foreground/[0.07] pr-2 pl-4 text-sm"
          >
            <span className="flex min-w-0 items-center gap-2 text-foreground">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-foreground text-background">
                <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.5} />
              </span>
              <span className="truncate">You are on the list</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setEmail('');
                setStatus('idle');
              }}
              className="h-8 shrink-0 rounded-full px-3 text-muted-foreground outline-none transition-[color,scale] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            >
              Undo
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={scope}
            noValidate
            onSubmit={submit}
            initial={HIDDEN}
            animate={SHOWN}
            exit={HIDDEN}
            transition={SPRING}
            className="flex h-12 items-center gap-1 rounded-full bg-foreground/[0.07] p-1 pl-4 ring-1 ring-transparent transition-shadow focus-within:ring-foreground/15 has-aria-invalid:ring-destructive/50"
          >
            <input
              type="email"
              aria-label="Email"
              aria-invalid={!!problem || undefined}
              aria-describedby={problemId}
              placeholder="you@example.com"
              value={email}
              disabled={status === 'sending'}
              onChange={(event) => {
                setEmail(event.target.value);
                setProblem(undefined);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60 disabled:opacity-60"
            />
            <motion.button
              ref={button}
              type="submit"
              disabled={status === 'sending'}
              className="relative flex h-10 shrink-0 overflow-hidden rounded-full bg-foreground text-sm font-medium text-background outline-none transition-[scale,opacity] hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none"
            >
              <span ref={sizer} aria-hidden className="invisible shrink-0 px-4 whitespace-nowrap">
                Subscribe
              </span>
              <AnimatePresence initial={false}>
                {status === 'sending' ? (
                  <motion.span
                    key="sending"
                    initial={HIDDEN}
                    animate={SHOWN}
                    exit={HIDDEN}
                    transition={FADE}
                    className="absolute inset-0 grid place-items-center"
                  >
                    <HugeiconsIcon icon={Loading03Icon} size={16} className="animate-spin" />
                    <span className="sr-only">Sending</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="label"
                    initial={HIDDEN}
                    animate={SHOWN}
                    exit={HIDDEN}
                    transition={FADE}
                    className="absolute inset-0 grid place-items-center whitespace-nowrap"
                  >
                    Subscribe
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
      <p id={problemId} aria-live="polite" className="h-4 px-4 text-xs text-destructive">
        <AnimatePresence mode="popLayout">
          {problem && (
            <motion.span key={problem} className="block" initial={HIDDEN} animate={SHOWN} exit={HIDDEN}>
              {problem}
            </motion.span>
          )}
        </AnimatePresence>
      </p>
    </div>
  );
}
