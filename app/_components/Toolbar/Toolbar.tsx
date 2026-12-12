'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentType, type FocusEvent, type ReactNode } from 'react';

import { CommandIcon } from '@/components/icons/command';
import { FullScreenIcon } from '@/components/icons/full-screen';
import { GithubIcon } from '@/components/icons/github';
import { InformationCircleIcon } from '@/components/icons/information-circle';
import type { AnimatedIconHandle, AnimatedIconProps } from '@/hooks/use-icon-animation';
import { usePalette } from '@/hooks/use-palette';
import { keyLabel, modifierLabel, platformOf, TOGGLE_KEY } from '@/lib/keys';
import { previewOf, site, sourceOf } from '@/lib/site';

import { Hint, type HintTarget } from './Hint';

type AnimatedIcon = ComponentType<AnimatedIconProps>;

const BUTTON =
  'grid size-9 place-items-center rounded-full text-muted-foreground outline-none transition-[scale,background-color,color] duration-150 ease-out hover:bg-foreground/8 hover:text-foreground active:scale-95 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/10 aria-pressed:text-foreground motion-reduce:transition-none motion-reduce:active:scale-100';

function useGlyph(Icon: AnimatedIcon) {
  const handle = useRef<AnimatedIconHandle>(null);
  return {
    glyph: <Icon ref={handle} size={18} />,
    play: () => handle.current?.startAnimation(),
  };
}

const OPEN_DELAY = 400;
const CLOSE_GRACE = 120;

function useHint() {
  const [target, setTarget] = useState<HintTarget>();
  const [previous, setPrevious] = useState<HintTarget>();
  const [travel, setTravel] = useState(0);
  const timer = useRef<number>(undefined);
  const shown = useRef<HintTarget>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (next: HintTarget) => {
    const was = shown.current;
    setTravel(was ? Math.sign(next.center - was.center) : 0);
    setPrevious(was);
    shown.current = next;
    setTarget(next);
  };
  const hide = () => {
    clearTimeout(timer.current);
    shown.current = undefined;
    setTarget(undefined);
  };
  const targetOf = (id: string, label: ReactNode, node: HTMLElement): HintTarget => ({
    id,
    label,
    center: node.offsetLeft + node.offsetWidth / 2,
    bound: node.parentElement?.offsetWidth ?? 0,
  });

  const on = (id: string, label: ReactNode, play: () => void) => ({
    onPointerEnter: (event: { currentTarget: HTMLElement }) => {
      play();
      clearTimeout(timer.current);
      const next = targetOf(id, label, event.currentTarget);
      if (shown.current) show(next);
      else timer.current = window.setTimeout(() => show(next), OPEN_DELAY);
    },
    onPointerLeave: () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(hide, CLOSE_GRACE);
    },
    onPointerDown: hide,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      clearTimeout(timer.current);
      show(targetOf(id, label, event.currentTarget));
    },
    onBlur: hide,
  });

  return { target, previous, travel, on };
}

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
  const about = useGlyph(InformationCircleIcon);
  const preview = useGlyph(FullScreenIcon);
  const source = useGlyph(GithubIcon);
  const commands = useGlyph(CommandIcon);
  const hint = useHint();

  return (
    <div className="glass-rim absolute top-4 right-4 z-30 flex items-center gap-0.5 rounded-full border border-border/60 bg-card/75 p-1 backdrop-blur-[6px] backdrop-saturate-[115%] supports-[color:oklch(from_red_l_c_h)]:border-0 [--rim-highlight:0.16] [--rim-ink:var(--foreground)]">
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
      <Hint target={hint.target} previous={hint.previous} travel={hint.travel} />
    </div>
  );
}
