export type Shape = 'arrow' | 'pointer' | 'text' | 'open' | 'closed';

const POINTING = new Set([
  'button',
  'link',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'tab',
  'switch',
  'checkbox',
]);
const TYPING = new Set(['textbox', 'searchbox', 'combobox', 'spinbutton']);

export function shapeFor(cursor: string, role: string | null, pressed: boolean): Shape {
  if (cursor === 'grab' || cursor === 'grabbing') return pressed || cursor === 'grabbing' ? 'closed' : 'open';
  if (cursor === 'text') return 'text';
  if (cursor === 'pointer') return 'pointer';
  if (role && TYPING.has(role)) return 'text';
  if (role && POINTING.has(role)) return 'pointer';
  return 'arrow';
}
