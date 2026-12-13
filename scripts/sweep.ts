import { DeleteObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';

import type { Recordings } from '@/lib/cdn';

import { BUCKET } from './record/bucket';
import { doomed, PREFIX, type Stored } from './record/manifest';
import { MANIFEST, ROOT } from './record/repo';
import { run } from './record/shell';

const RELEASES = 5;

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: env('R2_ENDPOINT'),
  credentials: { accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY') },
});

const lines = (text: string) => text.split('\n').filter(Boolean);
const manifestAt = (revision: string) =>
  run(ROOT, 'git', 'show', `${revision}:${MANIFEST}`).then(
    (text) => JSON.parse(text) as Recordings,
    () => ({}),
  );

await run(ROOT, 'git', 'fetch', '--quiet', '--prune', 'origin');
const releases = lines(await run(ROOT, 'git', 'log', `-${RELEASES}`, '--format=%H', 'origin/main', '--', MANIFEST));
const branches = lines(await run(ROOT, 'git', 'for-each-ref', '--format=%(refname)', 'refs/remotes/origin'));
const kept = await Promise.all([...releases, ...branches].map(manifestAt));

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
console.log(`${objects.length} files under ${PREFIX}, ${gone.length} deleted${gone.length ? `: ${gone.join(', ')}` : '.'}`);
