import { defineConfig } from 'vite';

export default defineConfig({
  base: '/monitoring/',
  build: { outDir: '../../site/monitoring', emptyOutDir: true },
});
