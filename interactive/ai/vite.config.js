import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ai/',
  build: { outDir: '../../site/ai', emptyOutDir: true },
});
