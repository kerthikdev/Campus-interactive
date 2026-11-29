import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { startSSHBridge } from './ssh-bridge.mjs';

const { values } = parseArgs({ options: {
  host: { type: 'string' },
  port: { type: 'string' },
  strictPort: { type: 'boolean' },
  force: { type: 'boolean' },
} });
const vite = await createServer({
  server: {
    host: values.host,
    port: values.port === undefined ? undefined : Number(values.port),
    strictPort: values.strictPort,
  },
  optimizeDeps: { force: values.force },
});
await vite.listen();
vite.printUrls();
const bridge = startSSHBridge();
bridge.on('error', () => vite.config.logger.warn('Local SSH bridge could not bind to port 4192.'));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => {
  bridge.close();
  await vite.close();
  process.exit();
});
