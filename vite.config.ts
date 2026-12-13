import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { internshipVitePlugin } from './api/internship/vite-middleware.js'

const internshipEnv = { ...loadEnv('production', process.cwd(), ''), ...process.env }

export default defineConfig({
  plugins: [react(), internshipVitePlugin(internshipEnv)],
  build: {manifest: true},
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    fs: {
      // API data and encryption keys are not frontend assets.
      deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/backend/**', '**/appsail/**', '**/tmp/**'],
    },
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true,
        xfwd: true,
        secure: false,
        ws: true,
        configure(proxy) {
          proxy.on('error', (_error, _request, response) => {
            // A local upstream failure must be a JSON service error, not an empty 500.
            if ('writeHead' in response && !response.headersSent && !response.writableEnded) {
              response.writeHead(503, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
              response.end(JSON.stringify({detail: 'The local API connection is unavailable. Restart the app with npm run dev from the project folder.'}));
            }
          });
        },
      },
    },
  },
})

