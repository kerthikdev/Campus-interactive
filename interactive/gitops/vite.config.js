import { defineConfig } from 'vite';

export default defineConfig({
  base: '/gitops/',
  build: { outDir: '../../site/gitops', emptyOutDir: true },
});
