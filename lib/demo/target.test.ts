import { describe, expect, it } from 'vitest';

import { findTarget } from './target';

const rootOf = (html: string) => {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
};

describe('findTarget', () => {
  it('finds an element by the role and name a screen reader gives it', () => {
    const root = rootOf('<button>Cancel</button><button>Subscribe</button><input type="email" aria-label="Email" />');
    expect(findTarget(root, { role: 'button', name: 'Subscribe' })?.textContent).toBe('Subscribe');
    expect(findTarget(root, { role: 'textbox', name: 'Email' })?.tagName).toBe('INPUT');
  });

  it('takes a pattern, or the first of a role when no name is given', () => {
    const root = rootOf('<button aria-label="Actions for Moodboard">…</button><button aria-label="Actions for Notes">…</button>');
    expect(findTarget(root, { role: 'button', name: /Notes/ })?.getAttribute('aria-label')).toBe('Actions for Notes');
    expect(findTarget(root, { role: 'button' })?.getAttribute('aria-label')).toBe('Actions for Moodboard');
  });

  it('finds nothing that is not labelled as asked', () => {
    expect(findTarget(rootOf('<div class="button">Subscribe</div>'), { role: 'button', name: 'Subscribe' })).toBeUndefined();
  });
});
