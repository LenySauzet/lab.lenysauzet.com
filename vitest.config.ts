import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest-setup.ts'],
    include: ['{app,components,hooks,lib,packages,experiments,scripts}/**/*.test.{ts,tsx}'],
  },
});
