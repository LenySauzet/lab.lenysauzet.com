'use client';

import { PipetteIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Popover } from 'radix-ui';
import { useRef, useState, type ReactNode } from 'react';

import { pickFromStage } from '@/hooks/use-loupe';
import { useStage } from '@/hooks/use-stage';
import { hexOf, hsvaOf, hsvFor, parseHex, type Hsva } from '@/lib/panel/color';
import { canPickFromScreen, pickFromScreen } from '@/lib/panel/eyedropper';
import { cn } from '@/lib/utils';

import { ROW, VALUE } from '../row';
import { Fields } from './Fields';
import { checker, Hue, Opacity, Plane } from './Pads';

interface ColorPickerProps {
  label: ReactNode;
  value: string;
  alpha?: boolean;
  onChange: (value: string) => void;
}

export function ColorPicker({ label, value, alpha = false, onChange }: ColorPickerProps) {
  const pointer = useRef(false);
  const picking = useRef(false);
  return (
    <Popover.Root>
      <Popover.Trigger
        data-row
        onPointerDown={() => (pointer.current = true)}
        onKeyDown={() => (pointer.current = false)}
        className="group/choice block w-full rounded-md text-left outline-none"
      >
        <span
          className={cn(
            ROW,
            'group-active/choice:scale-[0.98] group-focus-visible/choice:ring-1 group-focus-visible/choice:ring-foreground/30 group-data-[state=open]/choice:bg-foreground/[0.06]',
          )}
        >
          {label}
          <span className="flex items-center gap-2">
            <span className={cn(VALUE, 'font-mono')}>{value.toUpperCase()}</span>
            <span
              aria-hidden
              className="size-3.5 rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
              style={{ background: `linear-gradient(${value}, ${value}), ${checker(6)}` }}
            />
          </span>
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-panel-popup
          side="left"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          onCloseAutoFocus={(event) => pointer.current && event.preventDefault()}
          onInteractOutside={(event) => picking.current && event.preventDefault()}
          onEscapeKeyDown={(event) => picking.current && event.preventDefault()}
          className="glass-surface z-50 flex w-72 origin-(--radix-popover-content-transform-origin) flex-col gap-3 rounded-lg p-3 text-xs text-muted-foreground shadow-[0_12px_32px_-16px_rgb(0_0_0/0.5)] outline-none duration-100 data-[state=closed]:duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none"
        >
          <Picker value={value} alpha={alpha} onChange={onChange} onPicking={(on) => (picking.current = on)} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface PickerProps extends Omit<ColorPickerProps, 'label' | 'alpha'> {
  alpha: boolean;
  onPicking: (on: boolean) => void;
}

function Picker({ value, alpha, onChange, onPicking }: PickerProps) {
  const [hsva, setHsva] = useState(() => hsvaOf(parseHex(value, alpha) ?? '#000000'));
  const shown = hsvFor(value, hsva, alpha);
  if (shown !== hsva) setHsva(shown);

  const pick = (next: Hsva) => {
    setHsva(next);
    onChange(hexOf(next, alpha));
  };

  const pickFrom = useStage((state) => (state.capture ? pickFromStage : canPickFromScreen() ? pickFromScreen : undefined));
  const [picking, setPicking] = useState(false);
  const sample = (from: () => Promise<string | undefined>) => {
    onPicking(true);
    setPicking(true);
    void from()
      .then((hex) => hex && pick({ ...hsvFor(hex, shown), a: shown.a }))
      .finally(() => {
        onPicking(false);
        setPicking(false);
      });
  };

  return (
    <>
      <Plane hsva={shown} onChange={pick} />
      <div className="flex items-center gap-2">
        {pickFrom && (
          <button
            type="button"
            aria-label="Pick a colour"
            aria-pressed={picking}
            onClick={() => sample(pickFrom)}
            className="grid size-7 shrink-0 place-items-center rounded-md text-subtle-foreground outline-none transition-[color,background-color,scale] duration-150 hover:text-foreground aria-pressed:bg-foreground/[0.08] aria-pressed:text-foreground focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-foreground/30 active:scale-90"
          >
            <HugeiconsIcon icon={PipetteIcon} size={13} />
          </button>
        )}
        <div className="flex flex-1 flex-col gap-3 py-1">
          <Hue hsva={shown} onChange={pick} />
          {alpha && <Opacity hsva={shown} onChange={pick} />}
        </div>
      </div>
      <Fields hsva={shown} alpha={alpha} onChange={pick} />
    </>
  );
}
