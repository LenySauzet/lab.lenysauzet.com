'use client';

import Link from 'next/link';
import { useRef, type ComponentType, type RefAttributes } from 'react';

import { CommandIcon } from '@/components/icons/command';
import { FullScreenIcon } from '@/components/icons/full-screen';
import { GithubIcon } from '@/components/icons/github';
import { InformationCircleIcon } from '@/components/icons/information-circle';
import { usePalette } from '@/hooks/use-palette';
import type { AnimatedIconHandle } from '@/lib/use-icon-animation';
import { site, sourceOf } from '@/lib/site';

type AnimatedIcon = ComponentType<{ size?: number } & RefAttributes<AnimatedIconHandle>>;

const BUTTON =
  'grid size-9 place-items-center rounded-full text-muted-foreground outline-none transition-[scale,background-color,color] duration-150 ease-out hover:scale-105 hover:bg-foreground/8 hover:text-foreground active:scale-95 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/10 aria-pressed:text-foreground motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100';

function useGlyph(Icon: AnimatedIcon) {
  const handle = useRef<AnimatedIconHandle>(null);
  return {
    glyph: <Icon ref={handle} size={18} />,
    play: () => handle.current?.startAnimation(),
  };
}

interface ToolbarProps {
  slug?: string;
  info?: boolean;
  onInfo?: () => void;
}

export function Toolbar({ slug, info, onInfo }: ToolbarProps) {
  const openPalette = usePalette((state) => state.setOpen);
  const about = useGlyph(InformationCircleIcon);
  const preview = useGlyph(FullScreenIcon);
  const source = useGlyph(GithubIcon);
  const commands = useGlyph(CommandIcon);

  return (
    <div className="glass-rim absolute top-4 right-4 z-30 flex items-center gap-0.5 rounded-full border border-border/60 bg-card/75 p-1 backdrop-blur-[6px] backdrop-saturate-[115%] supports-[color:oklch(from_red_l_c_h)]:border-0 [--rim-highlight:0.16] [--rim-ink:var(--foreground)]">
      {onInfo && (
        <button
          type="button"
          aria-label="About this experiment"
          aria-pressed={info}
          onPointerEnter={about.play}
          onClick={onInfo}
          className={BUTTON}
        >
          {about.glyph}
        </button>
      )}
      {slug && (
        <Link href={`/${slug}/preview`} aria-label="Open the preview" onPointerEnter={preview.play} className={BUTTON}>
          {preview.glyph}
        </Link>
      )}
      <a
        href={slug ? sourceOf(slug) : site.repository}
        target="_blank"
        rel="noopener"
        aria-label="View the source on GitHub"
        onPointerEnter={source.play}
        className={BUTTON}
      >
        {source.glyph}
      </a>
      <button
        type="button"
        aria-label="Open the commands"
        aria-keyshortcuts="Meta+K Control+K"
        onPointerEnter={commands.play}
        onClick={() => openPalette(true)}
        className={BUTTON}
      >
        {commands.glyph}
      </button>
    </div>
  );
}
