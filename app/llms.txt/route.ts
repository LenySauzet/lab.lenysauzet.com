import { catalogue } from '@/lib/experiments/catalogue';
import { llmsText } from '@/lib/seo/markdown';

export const dynamic = 'force-static';

export const GET = () =>
  new Response(llmsText(catalogue.filter((entry) => !entry.meta.draft)), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
