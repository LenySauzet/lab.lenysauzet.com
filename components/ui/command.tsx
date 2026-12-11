'use client';

import { Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Command as CommandPrimitive } from 'cmdk';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRef, useState, type ComponentProps, type ReactNode } from 'react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { cn } from '@/lib/utils';

function Command({ className, onKeyDown, onPointerDown, ...props }: ComponentProps<typeof CommandPrimitive>) {
  const [keyed, setKeyed] = useState(false);
  return (
    <CommandPrimitive
      data-slot="command"
      data-keyed={keyed ? '' : undefined}
      onKeyDown={(event) => {
        setKeyed(true);
        onKeyDown?.(event);
      }}
      onPointerDown={(event) => {
        setKeyed(false);
        onPointerDown?.(event);
      }}
      className={cn('flex size-full flex-col overflow-hidden rounded-xl! bg-transparent text-popover-foreground', className)}
      {...props}
    />
  );
}

interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}

function CommandDialog({ open, onOpenChange, title, description, children, className }: CommandDialogProps) {
  const still = usePrefersReducedMotion();
  const returnTo = useRef<HTMLElement | null>(null);
  const transition = { duration: 0.15, ease: 'easeOut' } as const;
  // Animate the variable, not backdrop-filter: the class then keeps the `-webkit-` prefix Safari needs.
  const away = { opacity: 0, scale: still ? 1 : 0.95, '--dialog-blur': '0px' };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 isolate z-110 touch-pinch-zoom bg-background/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transition}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content
              data-slot="dialog-content"
              forceMount
              asChild
              onOpenAutoFocus={() => {
                returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (returnTo.current?.isConnected) returnTo.current.focus({ preventScroll: true });
              }}
            >
              <Panel
                className={cn(
                  'glass-rim fixed top-[20%] left-1/2 z-110 w-[600px] max-w-[95vw] -translate-x-1/2 touch-pinch-zoom overflow-hidden rounded-xl border border-muted-foreground/15 bg-card/75 text-sm text-popover-foreground outline-none backdrop-blur-(--dialog-blur) backdrop-saturate-[115%] supports-[color:oklch(from_red_l_c_h)]:border-0 [--rim-highlight:0.16] [--rim-ink:var(--foreground)]',
                  className,
                )}
                initial={away}
                animate={{ opacity: 1, scale: 1, '--dialog-blur': '6px' }}
                exit={away}
                transition={transition}
              >
                <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
                {children}
              </Panel>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

function Panel(props: ComponentProps<typeof motion.div>) {
  const present = useIsPresent();
  return (
    <motion.div
      {...props}
      inert={!present}
      onKeyDownCapture={(event) => {
        if (!present && event.key === 'Enter') event.stopPropagation();
      }}
    />
  );
}

function CommandInput({ className, ...props }: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div className="mx-(--rim-width) flex h-[55px] items-center border-b-[1.5px] border-foreground/10 px-[calc(18px-var(--rim-width))]">
      <CommandPrimitive.Input
        name="search"
        enterKeyHint="go"
        data-1p-ignore
        data-lpignore="true"
        className={cn(
          'w-full bg-transparent text-base outline-hidden placeholder:text-subtle-foreground sm:text-sm',
          className,
        )}
        {...props}
      />
    </div>
  );
}

function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      className={cn(
        'max-h-[min(460px,50vh)] scroll-py-2 overflow-x-hidden overflow-y-auto overscroll-contain p-2 outline-none [scrollbar-width:none]',
        className,
      )}
      {...props}
    />
  );
}

function CommandEmpty({ className, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty className={cn('py-6 text-center text-sm text-subtle-foreground', className)} {...props} />;
}

function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      className={cn(
        'overflow-hidden text-foreground not-first:mt-2 **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-[0.8125rem] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-subtle-foreground',
        className,
      )}
      {...props}
    />
  );
}

function CommandItem({ className, children, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      className={cn(
        "group/command-item relative flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-hidden select-none transition-[scale] duration-100 active:scale-[0.99] any-pointer-fine:data-selected:bg-foreground/5 any-pointer-fine:data-selected:text-foreground in-data-keyed:data-selected:bg-foreground/5 in-data-keyed:data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15rem]",
        className,
      )}
      {...props}
    >
      {children}
      <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="ml-auto hidden group-data-[checked=true]/command-item:block" />
    </CommandPrimitive.Item>
  );
}

function CommandHint({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'ml-auto truncate pl-6 text-sm font-normal text-subtle-foreground any-pointer-fine:group-data-selected/command-item:text-foreground in-data-keyed:group-data-selected/command-item:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export { Command, CommandDialog, CommandEmpty, CommandGroup, CommandHint, CommandInput, CommandItem, CommandList };
