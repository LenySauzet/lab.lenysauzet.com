import { catalogue } from '@/lib/experiments/catalogue';
import { entryOrNotFound, metadataOf } from '@/lib/experiments/metadata';
import { experimentData, serialize } from '@/lib/seo/structured-data';

export const dynamicParams = false;

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
  metadataOf((await params).slug, false);

export default async function ExperimentPage({ params }: { params: Promise<{ slug: string }> }) {
  const entry = await entryOrNotFound(params);
  return (
    <>
      <h1 className="sr-only">{entry.meta.title}</h1>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(experimentData(entry)) }} />
    </>
  );
}
