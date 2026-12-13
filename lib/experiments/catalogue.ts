import { published } from './order';
import { registry } from './registry.generated';

export const catalogue = published(registry, process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production');

export const indexed = published(catalogue, false);

export const findEntry = (slug: string) => catalogue.find((entry) => entry.slug === slug);
