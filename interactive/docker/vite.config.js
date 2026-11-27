import { defineConfig } from 'vite';

export default defineConfig({
  base: '/docker/',
  build: { outDir: '../../site/docker', emptyOutDir: true },
});
