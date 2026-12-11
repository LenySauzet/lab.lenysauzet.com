'use client';

import {
  ArrowUpRight01Icon,
  ComputerIcon,
  FullScreenIcon,
  Link01Icon,
  Moon02Icon,
  PlayIcon,
  RefreshIcon,
  SourceCodeIcon,
  Sun03Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useTheme } from 'next-themes';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { flushSync } from 'react-dom';

import { usePalette } from '@/hooks/use-palette';
import { useStage } from '@/hooks/use-stage';
import { catalogue, findEntry } from '@/lib/experiments/catalogue';
import { byRecent } from '@/lib/experiments/order';
import { chordKey, platformOf, TOGGLE_KEY } from '@/lib/keys';
import { sweep } from '@/lib/motion';
import { previewOf, site, sourceOf } from '@/lib/site';

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';

import { FadingList } from './FadingList';

const THEMES = [
  { id: 'light', label: 'Light', icon: Sun03Icon },
  { id: 'dark', label: 'Dark', icon: Moon02Icon },
  { id: 'system', label: 'System', icon: ComputerIcon },
] as const;

const ELSEWHERE = [
  { label: 'Blog', href: site.blog },
  { label: 'Portfolio', href: site.portfolio },
  { label: 'Source of the Lab', href: site.repository },
] as const;

const EXPERIMENTS = byRecent(catalogue);

const hostOf = (href: string) => new URL(href).host;

export function Palette() {
  const { open, setOpen } = usePalette();
  const router = useRouter();
  const { slug } = useParams<{ slug?: string }>();
  const previewing = usePathname().endsWith('/preview');
  const current = slug ? findEntry(slug) : undefined;
  const store = useStage((state) => state.store);
  const { theme, setTheme, forcedTheme } = useTheme();

  useEffect(() => {
    const platform = platformOf(navigator.userAgent);
    const toggle = (event: KeyboardEvent) => {
      if (chordKey(event, platform) !== TOGGLE_KEY) return;
      event.preventDefault();
      usePalette.setState((state) => ({ open: !state.open }));
    };
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, []);

  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Commands"
      description="Search the Lab and act on the current experiment."
    >
      <Command loop>
        <CommandInput placeholder="Type a command or search…" />
        <FadingList>
          <CommandEmpty>Nothing matches.</CommandEmpty>

          {current && (
            <CommandGroup heading={current.meta.title}>
              <CommandItem onSelect={run(() => navigator.clipboard.writeText(location.href))}>
                <HugeiconsIcon icon={Link01Icon} />
                Copy link with its settings
              </CommandItem>
              {!previewing && (
                <CommandItem onSelect={run(() => router.push(previewOf(current.slug, location.search)))}>
                  <HugeiconsIcon icon={FullScreenIcon} />
                  Open the preview
                </CommandItem>
              )}
              <CommandItem onSelect={run(() => window.open(sourceOf(current.slug), '_blank', 'noopener'))}>
                <HugeiconsIcon icon={SourceCodeIcon} />
                View the source
                <CommandHint>github.com</CommandHint>
              </CommandItem>
              {store && (
                <CommandItem onSelect={run(() => store.reset())}>
                  <HugeiconsIcon icon={RefreshIcon} />
                  Reset the settings
                </CommandItem>
              )}
            </CommandGroup>
          )}

          <CommandGroup heading="Experiments">
            {EXPERIMENTS.map((entry) => (
              <CommandItem
                key={entry.slug}
                value={`${entry.meta.title} ${entry.meta.collection}`}
                onSelect={run(() => router.push(`/${entry.slug}`))}
              >
                <HugeiconsIcon icon={PlayIcon} />
                {entry.meta.title}
                <CommandHint className="capitalize">{entry.meta.collection}</CommandHint>
              </CommandItem>
            ))}
          </CommandGroup>

          {!forcedTheme && (
            <CommandGroup heading="Theme">
              {THEMES.map(({ id, label, icon }) => (
                <CommandItem
                  key={id}
                  value={`Theme ${label}`}
                  data-checked={theme === id}
                  onSelect={() => sweep(() => flushSync(() => setTheme(id)))}
                >
                  <HugeiconsIcon icon={icon} />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          <CommandGroup heading="Elsewhere">
            {ELSEWHERE.map(({ label, href }) => (
              <CommandItem key={href} onSelect={run(() => window.open(href, '_blank', 'noopener'))}>
                <HugeiconsIcon icon={ArrowUpRight01Icon} />
                {label}
                <CommandHint>{hostOf(href)}</CommandHint>
              </CommandItem>
            ))}
          </CommandGroup>
        </FadingList>
      </Command>
    </CommandDialog>
  );
}
