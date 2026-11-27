import { defineConfig } from 'vite';

export default defineConfig({
  base: '/helm/',
  build: { outDir: '../../site/helm', emptyOutDir: true },
});
