import type { MetadataRoute } from 'next';

import { site } from '@/lib/site';

const ANSWER_ENGINES = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: ANSWER_ENGINES, allow: '/' },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
