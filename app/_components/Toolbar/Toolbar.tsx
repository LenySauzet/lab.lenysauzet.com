'use client';

import { CommandIcon, FullScreenIcon, InformationCircleIcon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import Link from 'next/link';

import { usePalette } from '@/hooks/use-palette';
import { site, sourceOf } from '@/lib/site';

const BUTTON =
  'grid size-9 place-items-center rounded-full text-muted-foreground outline-none transition-colors duration-150 hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/10 aria-pressed:text-foreground motion-reduce:transition-none';

function Glyph({ icon }: { icon: IconSvgElement }) {
  return <HugeiconsIcon icon={icon} strokeWidth={1.75} className="size-[1.15rem]" />;
}

interface ToolbarProps {
  slug?: string;
  info?: boolean;
  onInfo?: () => void;
}

export function Toolbar({ slug, info, onInfo }: ToolbarProps) {
  const openPalette = usePalette((state) => state.setOpen);

  return (
    <div className="glass-rim absolute top-4 right-4 z-30 flex items-center gap-0.5 rounded-full border border-border/60 bg-card/75 p-1 backdrop-blur-[6px] backdrop-saturate-[115%] supports-[color:oklch(from_red_l_c_h)]:border-0 [--rim-highlight:0.16] [--rim-ink:var(--foreground)]">
      {onInfo && (
        <button type="button" aria-label="About this experiment" aria-pressed={info} onClick={onInfo} className={BUTTON}>
          <Glyph icon={InformationCircleIcon} />
        </button>
      )}
      {slug && (
        <Link href={`/${slug}/preview`} aria-label="Open the preview" className={BUTTON}>
          <Glyph icon={FullScreenIcon} />
        </Link>
      )}
      <a href={slug ? sourceOf(slug) : site.repository} target="_blank" rel="noopener" aria-label="View the source on GitHub" className={BUTTON}>
        <Glyph icon={SourceCodeIcon} />
      </a>
      <button
        type="button"
        aria-label="Open the commands"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => openPalette(true)}
        className={BUTTON}
      >
        <Glyph icon={CommandIcon} />
      </button>
    </div>
  );
}
