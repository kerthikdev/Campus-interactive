import { createInternshipApi } from './[...path].js';

export function internshipVitePlugin(env = process.env) {
  const handle = createInternshipApi({ env });
  const middleware = (request, response, next) => {
    if (!request.url?.startsWith('/api/internship/')) return next();
    const chunks = []; let size = 0;
    request.on('data', chunk => { size += chunk.length; if (size <= 16_000) chunks.push(chunk); });
    request.on('end', async () => {
      if (size > 16_000) { response.writeHead(413, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); response.end('{"detail":"Request too large."}'); return; }
      try {
        const headers = new Headers();
        for (const [key, value] of Object.entries(request.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
        const url = new URL(request.url, `http://${request.headers.host || '127.0.0.1'}`);
        const body = ['GET', 'HEAD'].includes(request.method) ? undefined : Buffer.concat(chunks).toString('utf8');
        const result = await handle(new Request(url, { method: request.method, headers, ...(body !== undefined ? { body } : {}) }));
        response.statusCode = result.status;
        result.headers.forEach((value, key) => response.setHeader(key, value));
        response.end(await result.text());
      } catch {
        response.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        response.end('{"detail":"The independent internship service is unavailable."}');
      }
    });
  };
  return {
    name: 'oriviancampus-internship-api',
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
