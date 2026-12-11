const ORIGIN = 'https://cdn.lenysauzet.com';

export const mediaOf = (slug: string) => ({
  poster: `${ORIGIN}/lab/${slug}/poster.jpg`,
  video: `${ORIGIN}/lab/${slug}/preview.mp4`,
});
