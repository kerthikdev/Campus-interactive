import { defineConfig } from 'vite';

export default defineConfig({
  base: '/security-secrets/',
  build: { outDir: '../../site/security-secrets', emptyOutDir: true },
});
