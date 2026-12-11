import type { ComponentProps } from 'react';

import { Table as TablePrimitive } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <TablePrimitive className={cn('font-display leading-6 text-muted-foreground', className)} {...props} />
    </div>
  );
}
