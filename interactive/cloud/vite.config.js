import { defineConfig } from 'vite';

export default defineConfig({
  base: '/cloud/',
  build: { outDir: '../../site/cloud', emptyOutDir: true },
});
