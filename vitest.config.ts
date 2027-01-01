import path from 'node:path';
import { defineConfig } from 'vitest/config';

const ROOT = import.meta.dirname;

/** One project per app, because `@/` points to a different folder in each. */
const appProject = (name: string) => ({
  resolve: { alias: { '@': path.resolve(ROOT, `apps/${name}/app`) } },
  test: { name, include: [`apps/${name}/tests/**/*.test.ts`] },
});

export default defineConfig({
  test: {
    projects: [
      appProject('admin'),
      appProject('buyer'),
      appProject('seller'),
      { test: { name: 'packages', include: ['packages/*/tests/**/*.test.ts'] } },
    ],
  },
});
