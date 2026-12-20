import type { Target } from '@lab/kit';
import { computeAccessibleName, getRole } from 'dom-accessibility-api';

const matches = (name: string, wanted: Target['name']) =>
  wanted === undefined || (typeof wanted === 'string' ? name === wanted : wanted.test(name));

const shown = (element: Element) => element.checkVisibility?.() ?? true;

export function findTarget(root: Element, target: Target) {
  for (const element of root.querySelectorAll('*')) {
    if (getRole(element) !== target.role || !shown(element)) continue;
    if (matches(computeAccessibleName(element), target.name)) return element as HTMLElement;
  }
  return undefined;
}

export const describeTarget = ({ role, name }: Target) => (name === undefined ? role : `${role} "${String(name)}"`);
