import { defineConfig } from 'vite';

export default defineConfig({
  base: '/docker-compose/',
  build: { outDir: '../../site/docker-compose', emptyOutDir: true },
});
