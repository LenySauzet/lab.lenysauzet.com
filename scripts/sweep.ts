import { DeleteObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';

import type { Recordings } from '@/lib/cdn';

import { BUCKET, PREFIX } from './record/bucket';
import { MANIFEST, ROOT } from './record/repo';
import { run } from './record/shell';
import { doomed, retained, type Release, type Stored } from './record/sweep';

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

async function github<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${env('GITHUB_REPOSITORY')}/${path}`, {
    headers: { authorization: `Bearer ${env('GITHUB_TOKEN')}`, accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

async function releases(): Promise<Release[]> {
  const deployments = await github<{ id: number; sha: string; created_at: string }[]>(
    'deployments?environment=Production&per_page=100',
  );
  const live = await Promise.all(
    deployments.map(async ({ id, sha, created_at }) => {
      const [latest] = await github<{ state: string }[]>(`deployments/${id}/statuses?per_page=1`);
      return latest?.state === 'success' ? [{ sha, created: new Date(created_at) }] : [];
    }),
  );
  return live.flat();
}

const git = (...args: string[]) => run(ROOT, 'git', ...args);
const lines = (text: string) => text.split('\n').filter(Boolean);

async function manifestAt(revision: string) {
  const present = await git('cat-file', '-e', `${revision}:${MANIFEST}`).then(
    () => true,
    () => false,
  );
  if (!present) {
    await git('cat-file', '-e', `${revision}^{commit}`);
    return {};
  }
  return JSON.parse(await git('show', `${revision}:${MANIFEST}`)) as Recordings;
}

await git('fetch', '--quiet', '--prune', 'origin');
const branches = lines(await git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin'));
const shipped = retained(await releases(), new Date());
const kept = await Promise.all([...shipped, ...branches].map(manifestAt));

const s3 = new S3Client({
  region: 'auto',
  endpoint: env('R2_ENDPOINT'),
  credentials: { accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY') },
});

const objects: Stored[] = [];
let token: string | undefined;
do {
  const page = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: PREFIX, ContinuationToken: token }));
  for (const { Key, LastModified } of page.Contents ?? [])
    if (Key && LastModified) objects.push({ key: Key, uploaded: LastModified });
  token = page.NextContinuationToken;
} while (token);

const gone = doomed(objects, kept, new Date());
for (const key of gone) await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
console.log(
  `${shipped.length} releases and ${branches.length} branches kept; ${objects.length} files under ${PREFIX}, ${gone.length} deleted${gone.length ? `: ${gone.join(', ')}` : '.'}`,
);
