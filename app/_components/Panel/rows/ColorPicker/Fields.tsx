'use client';

import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Select } from 'radix-ui';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { Copy01Icon } from '@/components/icons/copy-01';
import { useColorFormat } from '@/hooks/use-color-format';
import { useGlyph } from '@/hooks/use-glyph';
import {
  CHANNELS,
  channelsOf,
  cssOf,
  FORMATS,
  fromChannels,
  hexOf,
  hsvaOf,
  nudgeAlong,
  parseHex,
  type Channel,
  type Hsva,
} from '@/lib/panel/color';
import { cn } from '@/lib/utils';

import { ITEM, MENU } from '../row';

const NAMES = { hex: 'Hex', rgb: 'RGB', hsl: 'HSL', oklch: 'OKLCH' } as const;
const OPACITY: Channel = { label: 'Opacity', max: 100, step: 1 };
const COPIED = 1200;
const STEPPERS = new Set(['ArrowUp', 'ArrowDown']);
const INPUT =
  'h-full min-w-0 flex-1 bg-transparent text-center text-foreground tabular-nums outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus:bg-foreground/[0.08]';

interface FieldsProps {
  hsva: Hsva;
  alpha: boolean;
  onChange: (hsva: Hsva) => void;
}

export function Fields({ hsva, alpha, onChange }: FieldsProps) {
  const [format, setFormat] = useColorFormat();
  return (
    <div className="flex items-center gap-1.5">
      <Select.Root value={format} onValueChange={(next) => setFormat(next as typeof format)}>
        <Select.Trigger
          aria-label="Colour format"
          className="glass-field group/format flex h-7 w-[4.5rem] shrink-0 items-center justify-between rounded-md px-2 text-foreground outline-none transition-colors duration-150 hover:bg-foreground/[0.08] focus-visible:ring-1 focus-visible:ring-foreground/30 data-[state=open]:bg-foreground/[0.08]"
        >
          <Select.Value />
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={12}
            className="text-subtle-foreground transition-transform duration-200 group-data-[state=open]/format:rotate-180"
          />
        </Select.Trigger>
        <Select.Portal>
          <Select.Content data-panel-popup position="popper" sideOffset={4} className={cn(MENU, 'min-w-28')}>
            <Select.Viewport>
              {FORMATS.map((option) => (
                <Select.Item key={option} value={option} className={ITEM}>
                  <Select.ItemText>{NAMES[option]}</Select.ItemText>
                  <Select.ItemIndicator className="absolute right-2 grid place-items-center">
                    <HugeiconsIcon icon={Tick02Icon} size={12} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      <div className="glass-field flex h-7 min-w-0 flex-1 divide-x divide-foreground/10 overflow-hidden rounded-md">
        {format === 'hex' ? (
          <HexField hsva={hsva} onChange={onChange} />
        ) : (
          channelsOf(hsva, format).map((value, index) => (
            <NumberField
              key={`${format}-${index}`}
              channel={CHANNELS[format][index]}
              value={value}
              onChange={(next) =>
                onChange(
                  fromChannels(
                    format,
                    channelsOf(hsva, format).map((was, at) => (at === index ? next : was)),
                    hsva,
                  ),
                )
              }
            />
          ))
        )}
        {alpha && (
          <NumberField
            channel={OPACITY}
            value={Math.round(hsva.a * 100)}
            unit="%"
            onChange={(next) => onChange({ ...hsva, a: next / 100 })}
          />
        )}
      </div>
      <Copy text={cssOf(hsva, format, alpha)} />
    </div>
  );
}

function useDraft(shown: string, commit: (text: string) => void) {
  const [draft, setDraft] = useState<string>();
  const settle = () => {
    if (draft !== undefined) commit(draft);
    setDraft(undefined);
  };
  return {
    value: draft ?? shown,
    onChange: (event: { target: { value: string } }) => setDraft(event.target.value),
    onBlur: settle,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter') settle();
      if (event.key === 'Escape' && draft !== undefined) setDraft(undefined);
    },
  };
}

interface NumberFieldProps {
  channel: Channel;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}

function NumberField({ channel, value, unit = '', onChange }: NumberFieldProps) {
  const draft = useDraft(`${value}${unit}`, (text) => {
    const next = parseFloat(text);
    if (Number.isFinite(next)) onChange(next);
  });
  return (
    <input
      aria-label={channel.label}
      inputMode="decimal"
      spellCheck={false}
      autoComplete="off"
      {...draft}
      onKeyDown={(event) => {
        const next = STEPPERS.has(event.key) ? nudgeAlong(value, event.key, event.shiftKey, channel) : undefined;
        if (next === undefined) return draft.onKeyDown(event);
        event.preventDefault();
        onChange(next);
      }}
      className={INPUT}
    />
  );
}

function HexField({ hsva, onChange }: Omit<FieldsProps, 'alpha'>) {
  const draft = useDraft(hexOf(hsva).slice(1).toUpperCase(), (text) => {
    const hex = parseHex(text);
    if (hex) onChange({ ...hsvaOf(hex), a: hsva.a });
  });
  return (
    <input aria-label="Hex" spellCheck={false} autoComplete="off" maxLength={7} {...draft} className={cn(INPUT, 'uppercase')} />
  );
}

function Copy({ text }: { text: string }) {
  const { glyph, play } = useGlyph(Copy01Icon, 14);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED);
    });
  };

  return (
    <button
      type="button"
      aria-label={copied ? 'Copied' : `Copy ${text}`}
      onClick={copy}
      onPointerEnter={play}
      className="grid size-7 shrink-0 place-items-center rounded-md text-subtle-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-foreground/30 active:scale-90"
    >
      {copied ? <HugeiconsIcon icon={Tick02Icon} size={14} className="text-foreground" /> : glyph}
    </button>
  );
}
