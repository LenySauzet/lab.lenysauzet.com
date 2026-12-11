import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center justify-center rounded-lg bg-primary/10 px-2.5 text-sm font-medium whitespace-nowrap text-primary',
        className,
      )}
      {...props}
    />
  );
}
