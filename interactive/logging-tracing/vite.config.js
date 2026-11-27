import { defineConfig } from 'vite';

export default defineConfig({
  base: '/logging-tracing/',
  build: { outDir: '../../site/logging-tracing', emptyOutDir: true },
});
