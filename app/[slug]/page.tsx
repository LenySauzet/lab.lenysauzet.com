import { catalogue } from '@/lib/experiments/catalogue';

import { Shell } from '../_components/Shell';
import { entryOrNotFound, metadataOf } from '@/lib/experiments/metadata';

export const dynamicParams = false;

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
  metadataOf((await params).slug, false);

export default async function ExperimentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await entryOrNotFound(params);
  return <Shell slug={slug} />;
}
