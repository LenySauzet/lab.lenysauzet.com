import { run } from './shell';

const BUCKET = 'lenysauzet-assets';
const TYPES = { jpg: 'image/jpeg', mp4: 'video/mp4' } as const;

const wrangler = (cwd: string, ...args: string[]) => run(cwd, 'bunx', 'wrangler', 'r2', 'object', ...args, '--remote');

export const put = (cwd: string, file: string, path: string) =>
  wrangler(
    cwd,
    ...['put', `${BUCKET}/lab/${file}`, '--file', path],
    ...['--content-type', TYPES[file.split('.').pop() as keyof typeof TYPES]],
    ...['--cache-control', 'public, max-age=31536000, immutable'],
  );

export const remove = (cwd: string, file: string) => wrangler(cwd, 'delete', `${BUCKET}/lab/${file}`);
