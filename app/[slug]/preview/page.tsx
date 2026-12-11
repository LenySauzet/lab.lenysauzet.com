import { catalogue } from '@/lib/experiments/catalogue';

import { entryOrNotFound, metadataOf } from '@/lib/experiments/metadata';
import { Preview } from './Preview';

export const dynamicParams = false;

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
  metadataOf((await params).slug, true);

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await entryOrNotFound(params);
  return <Preview slug={slug} />;
}
