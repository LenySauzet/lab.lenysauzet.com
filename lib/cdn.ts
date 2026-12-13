import recordings from './recordings.json';

const ORIGIN = 'https://cdn.lenysauzet.com';

export interface Recording {
  fingerprint: string;
  poster: string;
  thumbnail: string;
  video: string;
  preview: string;
}

export type Recordings = Partial<Record<string, Recording>>;

export type Media = Omit<Recording, 'fingerprint'>;

export const assetUrl = (name: string, file: string) => `${ORIGIN}/lab/${name}/${file}`;

export function mediaOf(name: string, from: Recordings = recordings): Media | undefined {
  const recording = from[name];
  if (!recording) return undefined;
  return {
    poster: assetUrl(name, recording.poster),
    thumbnail: assetUrl(name, recording.thumbnail),
    video: assetUrl(name, recording.video),
    preview: assetUrl(name, recording.preview),
  };
}
