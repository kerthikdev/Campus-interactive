import { defineConfig } from 'vite';

export default defineConfig({
  base: '/sre/',
  build: { outDir: '../../site/sre', emptyOutDir: true },
});
