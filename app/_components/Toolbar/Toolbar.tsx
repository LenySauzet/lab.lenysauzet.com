'use client';

import { CommandIcon, FullScreenIcon, InformationCircleIcon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';
import type { ComponentProps } from 'react';

import { usePalette } from '@/hooks/use-palette';
import { site, sourceOf } from '@/lib/site';
import { cn } from '@/lib/utils';

const buttonClass =
  'grid size-9 place-items-center rounded-md text-ink-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:text-ink';

function Glyph({ icon }: { icon: IconSvgElement }) {
  return <HugeiconsIcon icon={icon} strokeWidth={1.75} className="size-[1.15rem] drop-shadow-[0_0_6px_var(--ink-halo)]" />;
}

interface ToolbarProps extends ComponentProps<'div'> {
  slug?: string;
  info?: boolean;
  onInfo?: () => void;
}

export function Toolbar({ slug, info, onInfo, className, ...props }: ToolbarProps) {
  const openPalette = usePalette((state) => state.setOpen);

  return (
    <div className={cn('absolute top-4 right-4 z-30 flex items-center gap-1', className)} {...props}>
      {slug && onInfo && (
        <button type="button" aria-label="About this experiment" aria-pressed={info} onClick={onInfo} className={buttonClass}>
          <Glyph icon={InformationCircleIcon} />
        </button>
      )}
      {slug && (
        <Link href={`/${slug}/preview`} aria-label="Open the preview" className={buttonClass}>
          <Glyph icon={FullScreenIcon} />
        </Link>
      )}
      <a
        href={slug ? sourceOf(slug) : site.repository}
        target="_blank"
        rel="noopener"
        aria-label="View the source on GitHub"
        className={buttonClass}
      >
        <Glyph icon={SourceCodeIcon} />
      </a>
      <button type="button" aria-label="Open the commands" aria-keyshortcuts="Meta+K Control+K" onClick={() => openPalette(true)} className={buttonClass}>
        <Glyph icon={CommandIcon} />
      </button>
    </div>
  );
}
