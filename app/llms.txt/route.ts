import { indexed } from '@/lib/experiments/catalogue';
import { llmsText } from '@/lib/seo/markdown';

export const dynamic = 'force-static';

export const GET = () =>
  new Response(llmsText(indexed), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
