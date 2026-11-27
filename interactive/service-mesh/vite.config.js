import { defineConfig } from 'vite';

export default defineConfig({
  base: '/service-mesh/',
  build: { outDir: '../../site/service-mesh', emptyOutDir: true },
});
