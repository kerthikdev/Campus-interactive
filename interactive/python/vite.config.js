import { defineConfig } from 'vite';

export default defineConfig({
  base: '/python/',
  build: { outDir: '../../site/python', emptyOutDir: true },
});
