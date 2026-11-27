import { defineConfig } from 'vite';

export default defineConfig({
  base: '/terraform/',
  build: { outDir: '../../site/terraform', emptyOutDir: true },
});
