import recordings from './recordings.json';

const ORIGIN = 'https://cdn.lenysauzet.com';

export const POSTER_SIZE = { width: 1920, height: 1080 } as const;

export interface Media {
  poster: string;
  thumbnail: string;
  video: string;
  preview: string;
}

export type Recording = Media & { fingerprint: string };

export type Recordings = Partial<Record<string, Recording>>;

const urlOf = (name: string, file: string) => `${ORIGIN}/lab/${name}/${file}`;

export function mediaOf(name: string, from: Recordings = recordings): Media | undefined {
  const recording = from[name];
  if (!recording) return undefined;
  return {
    poster: urlOf(name, recording.poster),
    thumbnail: urlOf(name, recording.thumbnail),
    video: urlOf(name, recording.video),
    preview: urlOf(name, recording.preview),
  };
}
