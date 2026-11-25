import { defineConfig } from 'vite';
import foundations from './src/lessons/ch01-foundations.js';
import { processes } from './src/lessons/_process-management.js';
import { services } from './src/lessons/_service-management.js';
import { validateFoundationLesson } from './scripts/validate-foundations.mjs';

export default defineConfig({
  base: '/linux/',
  plugins: [{
    name: 'validate-linux-foundations',
    apply: 'build',
    buildStart() {
      for (const [id, lesson] of Object.entries({ ...foundations, processes, services })) validateFoundationLesson(id, lesson);
    },
  }],
  build: { outDir: '../site/linux', emptyOutDir: true },
});
