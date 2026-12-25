import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

const bridge = '127.0.0.1:4192';
const detailsKey = 'lx:ssh-details';
const pinKey = 'lx:ssh-host-pins';
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; }
}
export function mountSSH(panel) {
  if (!['127.0.0.1', 'localhost'].includes(location.hostname)) {
    panel.innerHTML = `
      <section class="ssh-hosted-setup" aria-label="Remote SSH setup">
        <h2>Connect from your computer</h2>
        <p>Start the Linux Playground and its SSH helper from your local Linux folder.</p>
        <p><code>npm run dev</code></p>
        <a class="btn btn--sm btn--primary" href="http://127.0.0.1:4191/linux/?terminal=ssh#/play"
          target="_blank" rel="noopener noreferrer">Open local SSH terminal (new tab)</a>
        <p>If the page does not open, check that the local app is running on port 4191.</p>
      </section>`;
    return () => {};
  }
  panel.innerHTML = `
    <div class="ssh-status">
      <output aria-live="polite">Remote terminal · Disconnected</output>
      <button class="btn btn--sm btn--primary" type="button" data-action="open">Connect to server</button>
      <button class="btn btn--sm" type="button" data-action="disconnect" hidden>Disconnect</button>
      <button class="btn btn--sm" type="button" data-action="fullscreen" hidden>Full screen</button>
    </div>
    <section class="ssh-console" aria-label="Remote terminal"><p class="ssh-placeholder">Connect to a server to start typing.</p></section>
    <dialog class="card ssh-dialog" aria-labelledby="ssh-title">
      <header>
        <h2 id="ssh-title">Connect via SSH</h2>
        <p>Enter your server address, username and private key.</p>
      </header>
      <form class="ssh-form">
        <div class="ssh-address">
          <label>Server IP or hostname<input name="host" placeholder="192.0.2.10" required maxlength="253" autocomplete="off" autofocus></label>
          <label>Port<input name="port" type="number" min="1" max="65535" value="22" required></label>
        </div>
        <label>Username<input name="username" required maxlength="64" autocomplete="off"></label>
        <label class="ssh-file-field">Private key file
          <span class="ssh-file-picker">
            <input name="keyFile" type="file" aria-describedby="ssh-file-name">
            <span class="btn btn--sm ssh-file-button" aria-hidden="true">Choose file</span>
            <span id="ssh-file-name" aria-live="polite">No file chosen</span>
          </span>
        </label>
        <details class="ssh-key-options"><summary>Paste a key or add a passphrase</summary>
          <label>Or paste private key<textarea name="key" rows="4" maxlength="65536" autocomplete="off" spellcheck="false"></textarea></label>
          <label>Key passphrase<input name="passphrase" type="password" maxlength="1024" autocomplete="off"></label>
        </details>
        <label class="ssh-remember"><input name="remember" type="checkbox"> Remember host, port and username</label>
        <p class="ssh-feedback" role="status" hidden></p>
        <div class="ssh-actions">
          <button class="btn btn--primary" type="submit">Connect</button>
          <button class="btn" type="button" data-action="cancel">Cancel</button>
          <button class="btn btn--sm" type="button" data-action="forget">Forget details</button>
        </div>
      </form>
      <div class="ssh-trust" hidden><h3>Verify server identity</h3><p></p>
        <div class="ssh-actions"><button class="btn btn--primary" type="button" data-action="trust">Trust fingerprint</button>
        <button class="btn" type="button" data-action="decline">Decline</button></div>
      </div>
    </dialog>`;
  const dialog = panel.querySelector('dialog');
  const form = panel.querySelector('form');
  const feedback = panel.querySelector('.ssh-feedback');
  const field = name => form.elements.namedItem(name);
  const status = panel.querySelector('output');
  const consoleBox = panel.querySelector('.ssh-console');
  const trust = panel.querySelector('.ssh-trust');
  const action = name => panel.querySelector(`[data-action="${name}"]`);
  const submit = form.querySelector('[type="submit"]');
  const saved = read(detailsKey);
  for (const name of ['host', 'port', 'username']) if (saved[name]) field(name).value = saved[name];
  field('remember').checked = Boolean(saved.host);
  let ws, terminal, fit, observer, request;
  let generation = 0;
  let connected = false;
  const fileInput = field('keyFile');
  const fileName = panel.querySelector('#ssh-file-name');
  function updateFileName() {
    fileName.textContent = fileInput.files[0]?.name || 'No file chosen';
  }
  fileInput.addEventListener('change', updateFileName);
  function clearCredentials() {
    for (const name of ['key', 'keyFile', 'passphrase']) field(name).value = '';
    updateFileName();
  }
  function stop(message = 'Disconnected.') {
    generation++;
    request?.abort();
    ws?.close();
    ws = undefined;
    connected = false;
    observer?.disconnect();
    terminal?.dispose();
    terminal = undefined;
    consoleBox.replaceChildren();
    const placeholder = document.createElement('p');
    placeholder.className = 'ssh-placeholder';
    placeholder.textContent = 'Connect to a server to start typing.';
    consoleBox.append(placeholder);
    trust.hidden = true;
    form.hidden = false;
    submit.disabled = false;
    action('disconnect').hidden = action('fullscreen').hidden = true;
    clearCredentials();
    action('open').hidden = false;
    if (dialog.open) showFeedback(message);
    else status.textContent = message;
  }
  function send(payload) {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
  }
  function showFeedback(message) {
    feedback.textContent = message;
    feedback.hidden = !message;
  }
  function openDialog() {
    showFeedback('');
    dialog.showModal();
  }
  function dismiss() {
    stop();
    dialog.close();
    action('open').focus();
  }
  action('open').onclick = openDialog;
  action('cancel').onclick = dismiss;
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  action('disconnect').onclick = () => {
    stop();
    action('open').textContent = 'Reconnect';
    action('open').focus();
  };
  action('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement === panel) await document.exitFullscreen();
      else await panel.requestFullscreen();
    } catch { status.textContent = 'Full screen is unavailable.'; }
  };
  action('forget').onclick = () => {
    localStorage.removeItem(detailsKey);
    form.reset();
    updateFileName();
    showFeedback('Saved connection details removed.');
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const id = ++generation;
    const host = field('host').value.trim().toLowerCase();
    const port = Number(field('port').value);
    const username = field('username').value.trim();
    const target = JSON.stringify([host, port]);
    const keyFile = field('keyFile').files[0];
    if (keyFile?.size > 65536) return stop('Private key file exceeds 64 KiB.');
    if (!keyFile && !field('key').value.trim()) { showFeedback('Choose or paste your private key.'); return; }
    submit.disabled = true;
    showFeedback('Connecting to the local SSH bridge…');
    request = new AbortController();
    let token;
    try {
      const response = await fetch(`http://${bridge}/session-token`, {
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(4000)]), cache: 'no-store',
      });
      if (!response.ok) throw new Error();
      token = await response.text();
      if (!/^[a-f0-9]{64}$/.test(token)) throw new Error();
    } catch {
      if (id === generation) stop('Local SSH bridge unavailable. Run npm run dev or npm run ssh:bridge in the Linux folder.');
      return;
    }
    if (id !== generation) return;
    ws = new WebSocket(`ws://${bridge}/terminal`, token);
    ws.binaryType = 'arraybuffer';
    ws.onopen = async () => {
      if (id !== generation) return;
      try {
        const key = keyFile ? await keyFile.text() : field('key').value;
        if (id !== generation) return;
        send({ type: 'connect', host, port, username, key,
          passphrase: field('passphrase').value, cols: 80, rows: 24 });
        clearCredentials();
      } catch { if (id === generation) stop('Could not read the private key file.'); }
    };
    ws.onmessage = event => {
      if (id !== generation) return;
      if (typeof event.data !== 'string') {
        terminal?.write(new Uint8Array(event.data));
        return;
      }
      const { type, value } = JSON.parse(event.data);
      if (type === 'status') stop(value);
      if (type === 'fingerprint') {
        const pin = read(pinKey)[target];
        if (pin && pin !== value) {
          stop('Server host key changed. Connection blocked. Verify the new key independently.');
          return;
        }
        if (pin === value) send({ type: 'trust', accept: true });
        else {
          trust.querySelector('p').textContent = `Verify the SSH host fingerprint for ${host}:${port} with your server administrator before trusting it: ${value}`;
          form.hidden = true;
          trust.hidden = false;
          action('trust').onclick = () => {
            try {
              const pins = read(pinKey);
              if (pins[target] && pins[target] !== value) {
                stop('Server host key changed. Connection blocked. Verify the new key independently.');
                return;
              }
              localStorage.setItem(pinKey, JSON.stringify({ ...pins, [target]: value }));
            } catch {
              stop('Could not save the verified host fingerprint in this browser.');
              return;
            }
            trust.hidden = true;
            form.hidden = false;
            showFeedback('Authenticating…');
            send({ type: 'trust', accept: true });
          };
          action('decline').onclick = () => stop('Server fingerprint declined.');
          action('decline').focus();
        }
      }
      if (type === 'connected') {
        connected = true;
        try {
          if (field('remember').checked) localStorage.setItem(detailsKey, JSON.stringify({ host, port, username }));
          else localStorage.removeItem(detailsKey);
        } catch { /* Optional connection details are unavailable in this browser. */ }
        submit.textContent = 'Reconnect';
        dialog.close();
        showFeedback('');
        consoleBox.replaceChildren();
        action('open').hidden = true;
        action('disconnect').hidden = false;
        action('fullscreen').hidden = false;
        status.textContent = `Connected to ${username}@${host}:${port}. Commands here run on your real server.`;
        terminal = new Terminal({
          fontSize: 14, cursorBlink: true, scrollback: 1000,
          screenReaderMode: true, theme: { background: '#1f1d1a', foreground: '#fff8ec' },
        });
        fit = new FitAddon();
        terminal.loadAddon(fit);
        terminal.open(consoleBox);
        terminal.onData(value => send({ type: 'data', value }));
        terminal.onResize(size => send({ type: 'resize', ...size }));
        observer = new ResizeObserver(() => fit.fit());
        observer.observe(consoleBox);
        fit.fit();
        terminal.focus();
      }
    };
    ws.onerror = () => { if (id === generation) stop('Could not open the local SSH bridge session.'); };
    ws.onclose = () => { if (id === generation) stop(connected ? 'Disconnected.' : 'Connection closed.'); };
  };
  openDialog();
  return () => { dialog.close(); stop(); };
}
