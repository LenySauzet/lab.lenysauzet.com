import { catalogue, findEntry } from '@/lib/experiments/catalogue';
import { experimentMarkdown } from '@/lib/seo/markdown';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const entry = findEntry((await params).slug);
  if (!entry) return new Response('Not found.', { status: 404 });
  const { controls } = await entry.params();
  return new Response(experimentMarkdown(entry, controls), {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      ...(entry.meta.draft && { 'x-robots-tag': 'noindex' }),
    },
  });
}
