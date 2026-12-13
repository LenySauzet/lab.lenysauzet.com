import type { NextConfig } from 'next';

import redirects from './lib/experiments/redirects.generated.json';

const nextConfig: NextConfig = {
  redirects: async () => redirects,
};

export default nextConfig;
