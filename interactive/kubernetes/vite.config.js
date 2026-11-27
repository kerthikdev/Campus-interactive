import { defineConfig } from 'vite';

export default defineConfig({
  base: '/kubernetes/',
  build: { outDir: '../../site/kubernetes', emptyOutDir: true },
});
