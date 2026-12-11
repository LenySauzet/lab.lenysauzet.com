export const site = {
  name: 'The Lab of Lény Sauzet',
  description: 'Experiments in graphics, simulation and interfaces, each one live at its own address.',
  url: 'https://lab.lenysauzet.com',
  blog: 'https://blog.lenysauzet.com',
  portfolio: 'https://lenysauzet.com',
  repository: 'https://github.com/LenySauzet/lab.lenysauzet.com',
} as const;

export const sourceOf = (slug: string) => `${site.repository}/tree/main/experiments/${slug}`;
