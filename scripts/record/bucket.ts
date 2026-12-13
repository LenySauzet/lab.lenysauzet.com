import { run } from './shell';

export const BUCKET = 'lenysauzet-assets';
export const PREFIX = 'lab/';
const TYPES = { jpg: 'image/jpeg', mp4: 'video/mp4' } as const;

const wrangler = (cwd: string, ...args: string[]) => run(cwd, 'bunx', 'wrangler', 'r2', 'object', ...args, '--remote');

export const put = (cwd: string, file: string, path: string) =>
  wrangler(
    cwd,
    ...['put', `${BUCKET}/${PREFIX}${file}`, '--file', path],
    ...['--content-type', TYPES[file.split('.').pop() as keyof typeof TYPES]],
    ...['--cache-control', 'public, max-age=31536000, immutable'],
  );
