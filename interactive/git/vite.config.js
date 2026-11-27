import { defineConfig } from 'vite';

export default defineConfig({
  base: '/git/',
  build: { outDir: '../../site/git', emptyOutDir: true },
});
