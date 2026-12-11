import type { ReactNode } from 'react';

const DOTTED = { backgroundImage: 'linear-gradient(to right, var(--border) 50%, transparent 0)' };

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-xl font-semibold tracking-tight text-foreground">
      <span className="shrink-0">{children}</span>
      <span aria-hidden className="h-px flex-1 bg-size-[8px_1px] bg-repeat-x" style={DOTTED} />
    </h2>
  );
}
