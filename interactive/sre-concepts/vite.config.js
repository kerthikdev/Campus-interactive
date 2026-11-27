import { defineConfig } from 'vite';

export default defineConfig({
  base: '/sre-concepts/',
  build: { outDir: '../../site/sre-concepts', emptyOutDir: true },
});
