import { defineConfig } from 'vite';
import foundations from './src/lessons/ch01-foundations.js';
import { processes } from './src/lessons/_process-management.js';
import { services } from './src/lessons/_service-management.js';
import { packages } from './src/lessons/_package-management.js';
import { disks } from './src/lessons/_disk-management.js';
import { filesystems } from './src/lessons/_filesystem-management.js';
import { validateFoundationLesson } from './scripts/validate-foundations.mjs';

export default defineConfig({
  base: '/linux/',
  server: { host: '127.0.0.1', port: 4191, strictPort: true },
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: { include: ['react', 'react-dom/client', '@excalidraw/excalidraw'] },
  plugins: [{
    name: 'validate-linux-foundations',
    apply: 'build',
    buildStart() {
      for (const [id, lesson] of Object.entries({ ...foundations, processes, services, packages, disks, filesystems })) validateFoundationLesson(id, lesson);
    },
  }],
  build: { outDir: '../site/linux', emptyOutDir: true },
});
