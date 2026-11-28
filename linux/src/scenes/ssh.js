const NS = 'http://www.w3.org/2000/svg';

function svg(parent, name, attrs = {}, content) {
  const element = parent.ownerDocument.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  if (content !== undefined) element.textContent = content;
  parent.append(element);
  return element;
}

function polygon(g, iso, coords, cls) {
  svg(g, 'polygon', { points: coords.map(([x, y, z]) => iso(x, y, z).join(',')).join(' '), class: cls });
}

function prism(g, iso, width, depth, height, z = 0) {
  const x = width / 2, y = depth / 2, top = z + height;
  polygon(g, iso, [[-x,y,top],[x,y,top],[x,y,z],[-x,y,z]], 'face face--left');
  polygon(g, iso, [[x,-y,top],[x,y,top],[x,y,z],[x,-y,z]], 'face face--right');
  polygon(g, iso, [[-x,-y,top],[x,-y,top],[x,y,top],[-x,y,top]], 'face face--top');
}

const art = {
  laptop(g, iso, shared) {
    shared.client(g);
  },
  rack(g, iso) {
    prism(g, iso, 20, 17, 13);
    prism(g, iso, 20, 17, 13, 14);
    svg(g, 'path', { d: 'M-12,-13l10,6m-10,-19l10,6M4,-8l7,-4M4,-22l7,-4', class: 'ssh-detail' });
    svg(g, 'circle', { cx: -8, cy: -24, r: 2, class: 'ssh-led' });
  },
  terminal(g, iso, shared) {
    shared.terminal(g);
  },
  sheet(g, iso, shared) {
    shared.file(g);
  },
  folder(g, iso, shared) {
    shared.folder(g);
  },
  key(g) {
    const shape = 'M-20,-13a8,8 0 1,1 15,-4L19,-5l-3,5-5,-2-2,3-5,-3 2,-3-13,-7a8,8 0 0,1-13,-1Z';
    svg(g, 'path', { d: shape, transform: 'translate(0 4)', class: 'face face--right' });
    svg(g, 'path', { d: shape, class: 'face face--top' });
    svg(g, 'circle', { cx: -13, cy: -16, r: 3, class: 'ssh-keyhole' });
  },
  lock(g, iso) {
    prism(g, iso, 19, 10, 17);
    svg(g, 'path', { d: 'M-8,-17v-9a8,8 0 0,1 16,0v8', class: 'ssh-shackle' });
    svg(g, 'path', { d: 'M-1,-11v5', class: 'ssh-detail' });
  },
  seal(g, iso) {
    prism(g, iso, 22, 16, 5);
    svg(g, 'path', { d: 'M-8,-5l6,4 9,-8', class: 'ssh-detail' });
  },
};

function label(parent, x, y, text, cls) {
  svg(parent, 'text', { x, y, 'text-anchor': 'middle', class: cls }, text);
}

function object(root, item, shared) {
  const { kind, title, detail, description, x, y, tone, active, receiving } = item;
  const group = svg(root, 'g', {
    transform: `translate(${x},${y})`, class: `ssh-object node--${tone ?? 'server'}${receiving ? ' ssh-receiving' : ''}`,
    tabindex: '0', role: 'img', 'data-object': kind, 'aria-label': description ?? [title, detail].filter(Boolean).join('. '),
  });
  svg(group, 'title', {}, description ?? [title, detail].filter(Boolean).join(' — '));
  svg(group, 'ellipse', { cx: 0, cy: 4, rx: 25, ry: 7, class: 'ssh-shadow' });
  const body = svg(group, 'g', { class: `ssh-object__art${active ? ' ssh-working' : ''}`, 'aria-hidden': 'true' });
  art[kind](body, shared.iso, shared);
  label(group, 0, 22, title, 'ssh-label');
  if (detail) label(group, 0, 37, detail, 'ssh-detail-label');
}

const at = (kind, title, detail, x, y, tone, active = false, description) =>
  ({ kind, title, detail, x, y, tone, active, description });
const laptop = (title = 'Client', detail, x = 57, y = 105) => at('laptop', title, detail, x, y, 'client');
const rack = (title = 'Server', detail, x = 303, y = 105) => at('rack', title, detail, x, y, 'server');
const privateKey = () => at('key', 'Private key', 'Stays local', 62, 150, 'dns', false,
  'Private key. Stays on the client and signs the authentication request.');
const publicKey = (x, detail) => at('key', 'Public key', detail, x, 150, 'client');
const titles = {
  'ssh-overview': (phase) => ({
    objects: [laptop(), rack('Server', 'lab.example.com'),
      ...(phase === 2 ? [at('key', 'Host key', 'Verify fingerprint', 180, 166, 'queue', true)] : []),
      ...(phase >= 3 ? [at('lock', 'Encrypted', 'Ciphertext', 180, 169, 'cache', phase === 3)] : [])],
    channel: phase > 0, locked: phase >= 3, cargo: phase === 1 || phase === 3 || phase === 4 ? 'signal' : undefined,
  }),
  'ssh-connect': (phase) => ({
    objects: [laptop('Local shell', undefined, 66, 139), rack('SSH server', undefined, 287, 79),
      ...(phase === 1 ? [at('key', 'Host key', 'Verify fingerprint', 172, 58, 'queue', true)] : []),
      ...(phase === 2 ? [at('lock', 'User check', 'Student account', 184, 162, 'cache', true)] : []),
      ...(phase >= 3 ? [at('terminal', 'Remote shell', phase === 4 ? 'hostname' : 'Server prompt', 278, 166, 'dns', true)] : [])],
    channel: true, locked: phase >= 2, diagonal: true, cargo: phase === 0 || phase === 4 ? 'signal' : undefined, reverse: phase === 4,
  }),
  'ssh-keys': (phase) => ({
    objects: [laptop('Key owner', undefined, 62, 62), rack('SSH server', undefined, 298, 62),
      ...(phase === 0 ? [at('seal', 'Generate pair', 'Ed25519', 180, 152, 'dns', true)] : [privateKey(), publicKey(phase === 1 ? 165 : 298, phase === 1 ? 'May be shared' : 'authorized_keys')])],
    channel: phase >= 2, locked: phase >= 2, cargo: phase === 2 ? 'public' : phase === 3 ? 'signature' : undefined,
  }),
  'ssh-scp': (phase) => ({
    objects: [laptop('Local', undefined, 57, 66), rack('Remote', undefined, 303, 66),
      { ...at('sheet', phase === 3 ? 'notes-copy.txt' : 'notes.txt', phase === 3 ? 'Downloaded copy' : 'Local source', 64, 157, 'server'), receiving: phase === 3 },
      ...(phase > 0 && phase < 4 ? [{ ...at('sheet', 'notes.txt', phase === 3 ? 'Remote source' : 'Remote copy', 303, 157, 'dns'), receiving: phase === 1 }] : []),
      ...(phase === 4 ? [at('sheet', 'notes-copy.txt', 'Local copy', 183, 157, 'dns')] : [])],
    channel: phase > 0 && phase < 4, locked: true, cargo: phase === 1 || phase === 3 ? 'file' : undefined,
    reverse: phase === 3,
  }),
  'ssh-sftp': (phase) => ({
    objects: [at('folder', 'Local folder', phase === 2 ? 'report.txt' : 'notes.txt', 61, 112, 'dns', phase === 2),
      at('folder', phase ? 'reports/' : 'Remote home', phase === 3 ? 'notes.txt' : phase === 2 ? 'report.txt' : undefined, 299, 112, 'queue', phase === 1),
      ...(phase === 4 ? [at('seal', 'Path check', 'lpwd · pwd', 180, 163, 'cache', true)] : [])],
    channel: phase >= 1, locked: true, cargo: phase === 2 || phase === 3 ? 'file' : undefined, reverse: phase === 2,
  }),
  'ssh-config': (phase) => ({
    objects: phase < 2
      ? [at('sheet', 'Host lab', '~/.ssh/config', 71, 112, 'dns', phase === 0),
        ...(phase === 1 ? [rack('HostName', 'lab.example.com', 192, 112), at('key', 'IdentityFile', 'id_ed25519', 301, 112, 'queue', true)] : [])]
      : [laptop('Admin session', 'Keep open', 58, 104),
        phase === 4
          ? at('rack', 'Server policy', undefined, 300, 104, 'server', false,
            'Server policy. PasswordAuthentication no and PermitRootLogin no.')
          : rack('SSH server', undefined, 300, 104),
        at(phase === 2 || phase === 4 ? 'seal' : 'terminal',
          phase === 2 || phase === 4 ? 'Validate' : 'Second login',
          phase === 2 || phase === 4 ? 'sshd -t' : 'Public key', 181, 163, 'cache', true)],
    channel: phase >= 2, locked: phase >= 2, cargo: phase === 3 || phase === 5 ? 'signature' : undefined,
  }),
  'ssh-recap': (phase) => ({
    objects: [at('key', 'Trust host', undefined, 58, 100, 'queue', phase === 0),
      ...(phase >= 1 ? [at('lock', 'Authenticate', undefined, 141, 125, 'cache', phase === 1)] : []),
      ...(phase >= 2 ? [at('sheet', 'Transfer', undefined, 223, 100, 'dns', phase === 2)] : []),
      ...(phase >= 3 ? [at('seal', 'Check config', undefined, 303, 125, 'server', true)] : [])],
  }),
};

export const sshSceneIds = Object.keys(titles);

function channel(root, plan, shared) {
  const y = plan.diagonal ? 90 : plan.cargo === 'public' ? 119 : 94;
  const x1 = plan.diagonal ? 104 : 99, x2 = plan.diagonal ? 242 : 261;
  const line = `M${x1},${y}H${x2}`;
  svg(root, 'path', { d: line, class: 'ssh-channel__shadow', 'aria-hidden': 'true' });
  svg(root, 'path', { d: line, class: plan.locked ? 'ssh-channel ssh-channel--locked' : 'ssh-channel', 'aria-hidden': 'true' });
  svg(root, 'path', { d: line, class: 'ssh-channel__highlight', 'aria-hidden': 'true' });
  if (!plan.cargo) return;
  const end = plan.reverse ? x1 + 12 : x2 - 12;
  const cargo = svg(root, 'g', { transform: `translate(${end},${y})`, 'aria-hidden': 'true' });
  const payload = svg(cargo, 'g', { class: 'ssh-payload node--client', 'data-cargo': plan.cargo });
  payload.style.setProperty('--ssh-travel', `${(x2 - x1 - 24) * (plan.reverse ? 1 : -1)}px`);
  if (plan.cargo === 'file' || plan.cargo === 'public') {
    const model = svg(payload, 'g', { transform: 'translate(0 4) scale(.43)' });
    art[plan.cargo === 'file' ? 'sheet' : 'key'](model, shared.iso, shared);
  } else if (plan.cargo === 'signature') {
    svg(payload, 'path', { d: 'M-7,-5h14v10H-7Z M-4,0l3,2 5,-4', class: 'ssh-signal' });
  } else {
    svg(payload, 'path', { d: 'M-7,-4h14v8H-7Z M-4,-2l4,4 4,-4', class: 'ssh-signal' });
  }
}

export function renderSshScene(root, scene, shared) {
  const plan = titles[scene.sshScene](scene.phase);
  const diagram = svg(root, 'g', { class: 'ssh-scene', 'data-scene': scene.sshScene, 'data-phase': scene.phase });
  if (plan.channel) channel(diagram, plan, shared);
  for (const item of plan.objects) object(diagram, item, shared);
}
