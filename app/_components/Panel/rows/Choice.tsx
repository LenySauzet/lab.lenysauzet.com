'use client';

import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Select } from 'radix-ui';
import { useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { ITEM, MENU, ROW, VALUE } from './row';

interface ChoiceProps {
  label: ReactNode;
  value: string | undefined;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
}

export function Choice({ label, value, options, onChange, placeholder }: ChoiceProps) {
  const pointer = useRef(false);
  return (
    <Select.Root value={value ?? ''} onValueChange={onChange}>
      <Select.Trigger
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
          <span className="flex min-w-0 items-center gap-1">
            <span className={VALUE}>
              <Select.Value placeholder={placeholder} />
            </span>
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={12}
              className="shrink-0 text-subtle-foreground transition-transform duration-200 group-data-[state=open]/choice:rotate-180"
            />
          </span>
        </span>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          data-panel-popup
          position="popper"
          sideOffset={4}
          onCloseAutoFocus={(event) => pointer.current && event.preventDefault()}
          className={cn(MENU, 'w-(--radix-select-trigger-width)')}
        >
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item key={option} value={option} className={ITEM}>
                <Select.ItemText>{option}</Select.ItemText>
                <Select.ItemIndicator className="absolute right-2 grid place-items-center">
                  <HugeiconsIcon icon={Tick02Icon} size={12} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
