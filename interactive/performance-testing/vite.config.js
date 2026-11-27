import { defineConfig } from 'vite';

export default defineConfig({
  base: '/performance-testing/',
  build: { outDir: '../../site/performance-testing', emptyOutDir: true },
});
