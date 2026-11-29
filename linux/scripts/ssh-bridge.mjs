import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import ssh2 from 'ssh2';
import { WebSocketServer } from 'ws';

const port = 4192;
const origins = new Set([4170, 4191, 4173].flatMap(value =>
  ['localhost', '127.0.0.1'].map(host => `http://${host}:${value}`)));

export function startSSHBridge() {
  const token = randomBytes(32).toString('hex');
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 96 * 1024, perMessageDeflate: false });
  const permitted = request => request.headers.host === `127.0.0.1:${port}` && origins.has(request.headers.origin);
  const server = createServer((request, response) => {
    if (!permitted(request) || request.url !== '/session-token' || request.method !== 'GET') {
      response.writeHead(403).end();
      return;
    }
    response.writeHead(200, {
      'Access-Control-Allow-Origin': request.headers.origin,
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain',
      Vary: 'Origin',
    }).end(token);
  });
  server.on('upgrade', (request, socket, head) => {
    if (!permitted(request) || request.url !== '/terminal' ||
        request.headers['sec-websocket-protocol'] !== token || sockets.clients.size >= 4) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    sockets.handleUpgrade(request, socket, head, ws => bindSession(ws));
  });
  server.listen(port, '127.0.0.1');
  return server;
}

function bindSession(ws) {
  const ssh = new ssh2.Client();
  let channel;
  let verify;
  let started = false;
  let closed = false;
  let alive = true;
  const idle = setTimeout(() => finish('No connection request received.'), 5000);
  const heartbeat = setInterval(() => {
    if (!alive) return ws.terminate();
    alive = false;
    ws.ping();
  }, 10000);
  ws.on('pong', () => { alive = true; });
  const send = (type, value) => {
    if (ws.readyState === 1) ws.send(JSON.stringify({ type, value }));
  };
  function finish(message) {
    if (closed) return;
    closed = true;
    clearTimeout(idle);
    clearInterval(heartbeat);
    if (message) send('status', message);
    verify?.(false);
    verify = undefined;
    channel?.destroy();
    if (started) {
      ssh.end();
      ssh.destroy();
    }
    ws.close();
  }
  ws.on('close', () => finish());
  ws.on('error', () => finish());
  ssh.on('close', () => finish('Disconnected.'));
  ssh.on('error', error => {
    const message = ({
      ECONNREFUSED: 'Connection refused. Check the SSH port.',
      EHOSTUNREACH: 'Host unreachable.',
      ENETUNREACH: 'Network unreachable.',
      ENOTFOUND: 'Host name could not be resolved.',
      ETIMEDOUT: 'Connection timed out.',
    })[error.code] || ({
      'client-timeout': 'SSH handshake or host verification timed out.',
      'client-authentication': 'Authentication rejected. Check the username and authorized key.',
    })[error.level] || 'SSH connection failed.';
    finish(message);
  });
  ws.on('message', raw => {
    if (closed) return;
    let input;
    try { input = JSON.parse(raw.toString()); } catch { return finish('Invalid bridge message.'); }
    if (!input || typeof input !== 'object') return finish('Invalid bridge message.');
    if (input.type === 'trust' && verify) {
      const confirm = verify;
      verify = undefined;
      if (input.accept === true) confirm(true);
      else { confirm(false); finish('Server fingerprint declined.'); }
      return;
    }
    if (input.type === 'data' && channel && typeof input.value === 'string') {
      if (!channel.write(input.value) && channel.writableLength > 1024 * 1024) finish('Terminal input buffer limit exceeded.');
      return;
    }
    if (input.type === 'resize' && channel && dimensions(input)) {
      channel.setWindow(input.rows, input.cols, 0, 0);
      return;
    }
    if (started || input.type !== 'connect') return finish('Invalid bridge request.');
    clearTimeout(idle);
    if (typeof input.host !== 'string' || !/^[a-z0-9][a-z0-9.:-]{0,252}$|^::[a-f0-9:]+$/i.test(input.host) ||
        !Number.isInteger(input.port) || input.port < 1 || input.port > 65535 ||
        typeof input.username !== 'string' || !/^[a-z0-9_][a-z0-9_.@-]{0,63}$/i.test(input.username) ||
        typeof input.key !== 'string' || input.key.length > 65536 ||
        typeof input.passphrase !== 'string' || input.passphrase.length > 1024 || !dimensions(input)) {
      return finish('Check the host, port, username and key size.');
    }
    const parsed = ssh2.utils.parseKey(input.key, input.passphrase || undefined);
    input.key = input.passphrase = undefined;
    if (parsed instanceof Error) return finish(/encrypt|passphrase|decrypt/i.test(parsed.message)
      ? 'Unable to unlock the key. Check the passphrase.' : 'Unsupported or invalid private key.');
    const privateKey = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!privateKey?.isPrivateKey()) return finish('Choose an SSH private key.');
    started = true;
    ssh.once('ready', () => {
      ssh.shell({ term: 'xterm-256color', cols: input.cols, rows: input.rows }, (error, stream) => {
        if (closed) { stream?.destroy(); return; }
        if (error) return finish('The server declined an interactive shell.');
        channel = stream;
        send('connected', '');
        const output = data => {
          if (ws.bufferedAmount > 1024 * 1024) return finish('Terminal output buffer limit exceeded.');
          if (ws.readyState === 1) ws.send(data, { binary: true });
        };
        stream.on('data', output);
        stream.stderr.on('data', output);
        stream.on('close', () => finish('Remote shell closed.'));
        stream.on('error', () => finish('Remote shell interrupted.'));
      });
    });
    try {
      ssh.connect({
        host: input.host, port: input.port, username: input.username, privateKey: privateKey.getPrivatePEM(),
        readyTimeout: 35000, keepaliveInterval: 10000, keepaliveCountMax: 3,
        hostVerifier(key, callback) {
          const fingerprint = 'SHA256:' + createHash('sha256').update(key).digest('base64').replace(/=+$/, '');
          verify = callback;
          send('fingerprint', fingerprint);
        },
      });
    } catch { finish('SSH connection could not start.'); }
  });
}
function dimensions({ cols, rows }) {
  return Number.isInteger(cols) && cols >= 2 && cols <= 500 &&
    Number.isInteger(rows) && rows >= 2 && rows <= 250;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startSSHBridge().on('listening', () => console.log(`SSH bridge listening on 127.0.0.1:${port}`))
    .on('error', () => { console.error('Could not start the local SSH bridge.'); process.exitCode = 1; });
}
