export const ROW =
  'group/row relative flex h-8 w-full items-center justify-between gap-3 overflow-hidden rounded-md bg-foreground/[0.04] px-3 text-left text-xs text-muted-foreground outline-none select-none transition-[background-color,color,scale] duration-200 hover:bg-foreground/[0.06] hover:text-foreground/90 focus-visible:ring-1 focus-visible:ring-foreground/30';
export const VALUE =
  'relative truncate text-subtle-foreground tabular-nums transition-colors duration-200 group-hover/row:text-muted-foreground';
export const FIELD =
  'glass-field h-8 min-w-0 rounded-md px-3 text-xs text-foreground outline-none transition-[background-color,border-color] duration-200 placeholder:text-subtle-foreground hover:bg-foreground/[0.08] focus:border-foreground/20 focus:bg-foreground/[0.09]';
export const MENU =
  'glass-surface z-50 max-h-(--radix-select-content-available-height) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-lg p-1 text-xs text-muted-foreground shadow-[0_12px_32px_-16px_rgb(0_0_0/0.5)] duration-100 data-[state=closed]:duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none';
export const ITEM =
  'relative flex h-7 cursor-pointer items-center rounded-md pr-7 pl-2.5 outline-none select-none transition-colors duration-150 data-highlighted:bg-foreground/[0.08] data-highlighted:text-foreground data-[state=checked]:text-foreground';
