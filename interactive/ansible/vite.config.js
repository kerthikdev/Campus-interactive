import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ansible/',
  build: { outDir: '../../site/ansible', emptyOutDir: true },
});
