'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Hint, useHint } from '@/components/Hint';
import { CommandIcon } from '@/components/icons/command';
import { CursorPointer01Icon } from '@/components/icons/cursor-pointer-01';
import { FullScreenIcon } from '@/components/icons/full-screen';
import { GithubIcon } from '@/components/icons/github';
import { InformationCircleIcon } from '@/components/icons/information-circle';
import { SlidersHorizontalIcon } from '@/components/icons/sliders-horizontal';
import { useDemo } from '@/hooks/use-demo';
import { useGlyph } from '@/hooks/use-glyph';
import { usePalette } from '@/hooks/use-palette';
import { usePanelOpen } from '@/hooks/use-panel-open';
import { keyLabel, modifierLabel, platformOf, TOGGLE_KEY } from '@/lib/keys';
import { findEntry } from '@/lib/experiments/catalogue';
import { previewOf, site, sourceOf } from '@/lib/site';

const BUTTON =
  'grid size-9 place-items-center rounded-full text-muted-foreground outline-none transition-[scale,background-color,color] duration-150 ease-out hover:bg-foreground/8 hover:text-foreground active:scale-95 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/10 aria-pressed:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100';

function Shortcut() {
  return (
    <span className="text-subtle-foreground">
      {modifierLabel(platformOf(navigator.userAgent))}
      {keyLabel(TOGGLE_KEY)}
    </span>
  );
}

interface ToolbarProps {
  slug?: string;
  info?: boolean;
  onInfo?: () => void;
}

export function Toolbar({ slug, info, onInfo }: ToolbarProps) {
  const openPalette = usePalette((state) => state.setOpen);
  const router = useRouter();
  const [controlsOpen, setControlsOpen] = usePanelOpen();
  const about = useGlyph(InformationCircleIcon);
  const controls = useGlyph(SlidersHorizontalIcon);
  const preview = useGlyph(FullScreenIcon);
  const source = useGlyph(GithubIcon);
  const commands = useGlyph(CommandIcon);
  const demo = useGlyph(CursorPointer01Icon);
  const playing = useDemo((state) => state.playing);
  const setPlaying = useDemo((state) => state.setPlaying);
  const demoed = slug !== undefined && findEntry(slug)?.demo;
  const hint = useHint();

  return (
    <div className="glass-surface absolute top-4 right-4 z-30 flex items-center gap-0.5 rounded-full p-1">
      {onInfo && (
        <button
          type="button"
          aria-label="About this experiment"
          aria-pressed={info}
          {...hint.on('about', 'About', about.play)}
          onClick={onInfo}
          className={BUTTON}
        >
          {about.glyph}
        </button>
      )}
      {demoed && (
        <button
          type="button"
          aria-label="Play the demo"
          aria-pressed={playing}
          {...hint.on('demo', playing ? 'Stop the demo' : 'Demo', demo.play)}
          onClick={() => setPlaying(!playing)}
          className={BUTTON}
        >
          {demo.glyph}
        </button>
      )}
      {slug && (
        <button
          type="button"
          aria-label="Controls"
          aria-pressed={controlsOpen}
          {...hint.on('controls', 'Controls', controls.play)}
          onClick={() => setControlsOpen(!controlsOpen)}
          className={BUTTON}
        >
          {controls.glyph}
        </button>
      )}
      {slug && (
        <Link
          href={previewOf(slug)}
          aria-label="Open the preview"
          {...hint.on('preview', 'Preview', preview.play)}
          onClick={(event) => {
            event.currentTarget.href = previewOf(slug, location.search);
          }}
          onNavigate={(event) => {
            event.preventDefault();
            router.push(previewOf(slug, location.search));
          }}
          className={BUTTON}
        >
          {preview.glyph}
        </Link>
      )}
      <a
        href={slug ? sourceOf(slug) : site.repository}
        target="_blank"
        rel="noopener"
        aria-label="View the source on GitHub"
        {...hint.on('source', 'Source', source.play)}
        className={BUTTON}
      >
        {source.glyph}
      </a>
      <button
        type="button"
        aria-label="Open the commands"
        aria-keyshortcuts="Meta+K Control+K"
        {...hint.on(
          'commands',
          <>
            Commands <Shortcut />
          </>,
          commands.play,
        )}
        onClick={() => openPalette(true)}
        className={BUTTON}
      >
        {commands.glyph}
      </button>
      <Hint shown={hint.shown} />
    </div>
  );
}
