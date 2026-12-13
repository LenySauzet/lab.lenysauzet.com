'use client';

import type { ComponentType } from 'react';

import type { useHint } from '@/components/Hint';
import { useGlyph } from '@/hooks/use-glyph';
import type { AnimatedIconProps } from '@/hooks/use-icon-animation';
import { cn } from '@/lib/utils';

interface IconButtonProps {
  label: string;
  icon: ComponentType<AnimatedIconProps>;
  hint: ReturnType<typeof useHint>;
  onClick: () => void;
  glyph?: number;
  keepsFocus?: boolean;
  className?: string;
}

export function IconButton({ label, icon, hint, onClick, glyph: size = 15, keepsFocus, className }: IconButtonProps) {
  const { glyph, play } = useGlyph(icon, size);
  return (
    <button
      type="button"
      aria-label={label}
      {...hint.on(label, label, play)}
      onClick={onClick}
      onMouseDown={keepsFocus ? (event) => event.preventDefault() : undefined}
      className={cn(
        'grid size-8 place-items-center rounded-md text-subtle-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-foreground/30 active:scale-90',
        className,
      )}
    >
      {glyph}
    </button>
  );
}
