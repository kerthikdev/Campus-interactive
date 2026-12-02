import { cpSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';

const fonts = fileURLToPath(new URL('../../linux/public/excalidraw/', import.meta.url));

export function classroomAssets() {
  let config;
  return {
    name: 'shared-classroom-assets',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use(config.base + 'excalidraw', sirv(fonts, { dev: true }));
    },
    closeBundle() {
      if (config.command === 'build') {
        cpSync(fonts, resolve(config.root, config.build.outDir, 'excalidraw'), { recursive: true });
      }
    },
  };
}
