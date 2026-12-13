export const site = {
  name: 'The Lab of Lény Sauzet',
  author: 'Lény Sauzet',
  handle: '@LenySauzet',
  description: 'Experiments in graphics, simulation and interfaces, each one live at its own address.',
  url: 'https://lab.lenysauzet.com',
  blog: 'https://blog.lenysauzet.com',
  portfolio: 'https://lenysauzet.com',
  repository: 'https://github.com/LenySauzet/lab.lenysauzet.com',
} as const;

export const SHARE_SIZE = { width: 1200, height: 630 };

export const previewOf = (slug: string, search = '') => `/${slug}/preview${search}`;

export const urlOf = (slug: string) => `${site.url}/${slug}`;

export const sourceOf = (slug: string) => `${site.repository}/tree/main/experiments/${slug}`;
