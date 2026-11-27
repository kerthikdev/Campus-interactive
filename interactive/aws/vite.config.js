import { defineConfig } from 'vite';

export default defineConfig({
  base: '/aws/',
  build: { outDir: '../../site/aws', emptyOutDir: true },
});
