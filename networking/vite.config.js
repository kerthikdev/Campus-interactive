import { defineConfig } from 'vite';
import { classroomAssets } from '../shared/classroom/assets.js';

export default defineConfig({
  base: '/networking/',
  plugins: [classroomAssets()],
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: { include: ['react', 'react-dom/client', '@excalidraw/excalidraw'] },
  build: { outDir: '../site/networking', emptyOutDir: true },
});
