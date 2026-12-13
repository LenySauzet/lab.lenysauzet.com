import { decimals, type Control, type Slider, type Value, type ValueControl } from '@lab/kit';

type Track = Pick<Slider, 'min' | 'max' | 'step'>;

export function labelOf(key: string, control: { label?: string }) {
  if (control.label) return control.label;
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const fractionOf = (value: number, { min, max }: Track) => (max === min ? 0 : (value - min) / (max - min));

export const scrub = (start: number, moved: number, width: number, { min, max }: Track) =>
  width > 0 ? start + (moved / width) * (max - min) : start;

export function nudge(value: number, { min, max, step }: Track, direction: -1 | 1, large: boolean) {
  const unit = step ?? (max - min) / 100;
  return value + direction * unit * (large ? 10 : 1);
}

export function formatValue(control: ValueControl, value: Value): string {
  switch (control.kind) {
    case 'slider':
      return `${(value as number).toFixed(decimals(control.step ?? 0.01))}${control.unit ?? ''}`;
    case 'vector2':
      return (value as readonly [number, number]).map((part) => part.toFixed(decimals(control.step ?? 0.01))).join(', ');
    case 'color':
      return (value as string).toUpperCase();
    case 'toggle':
      return value ? 'On' : 'Off';
    case 'select':
      return value as string;
  }
}

export function typeOf(control: Control): string {
  switch (control.kind) {
    case 'slider':
      return `number, ${control.min} to ${control.max}`;
    case 'vector2':
      return `[number, number], ${control.min} to ${control.max}`;
    case 'color':
      return 'color';
    case 'toggle':
      return 'boolean';
    case 'select':
      return control.options.map((option) => `'${option}'`).join(' | ');
    case 'button':
      return 'action';
  }
}

export const defaultOf = (control: Control) => (control.kind === 'button' ? undefined : formatValue(control, control.default));
