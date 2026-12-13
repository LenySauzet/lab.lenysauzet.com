import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['experiments/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@lab/*', '!@lab/kit', '!@lab/kit/*', '!@lab/react', '!@lab/specimen', '!@lab/specimen/*'],
              message: 'An experiment never imports another one.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['app/**/opengraph-image.tsx'],
    rules: { '@next/next/no-img-element': 'off' },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'lib/experiments/registry.generated.ts', 'lib/experiments/loaders.generated.ts']),
]);
