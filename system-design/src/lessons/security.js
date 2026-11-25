import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  // ------------------------------------------------------------------ Authentication
  authentication: {
    subtitle: 'Proving who someone is — passwords, sessions, tokens, MFA and single sign-on.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'method', label: 'Method', icon: 'key' },
      { id: 'risk', label: 'Breach risk', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'rejected' }],
    nodes: {
      user: { kind: 'client', x: 0, y: 0, label: 'you' },
      app: { kind: 'server', x: 7, y: 0, label: 'App' },
      db: { kind: 'db', x: 13, y: 0, label: 'Users' },
      idp: { kind: 'auth', x: 7, y: -8, label: 'Identity', sub: 'provider' },
      attacker: { kind: 'client', x: 0, y: 8, label: 'attacker' },
    },
    learn: [
      { text: 'Storing passwords safely', at: 1 },
      { text: 'Sessions vs tokens', at: 2 },
      { text: 'Multi-factor authentication', at: 3 },
      { text: 'SSO with OAuth 2.0 / OpenID Connect', at: 4 },
    ],
    steps: [
      {
        short: 'Who?', tag: 'setup', title: 'Authentication: who are you?',
        body: [
          'Authentication proves identity. (Authorization — what you’re allowed to do — is the next lesson.)',
          'The classic way: a username and password, checked against what the server stored.',
        ],
        show: ['user', 'app', 'db'], edges: [['user', 'app'], ['app', 'db']],
        flows: [rt(['user', 'app', 'db'], { label: 'POST /login' })],
        metrics: { method: 'password', risk: '—' },
      },
      {
        short: 'Hashing', tag: 'technique', title: 'Never store passwords — store slow hashes',
        body: [
          'If the database leaks, plaintext passwords are instantly usable everywhere people reused them. Store a <b>hash</b> made with a deliberately slow algorithm (<b>bcrypt</b>, <b>scrypt</b>, <b>Argon2</b>) plus a unique random <b>salt</b>.',
          'At login, hash the attempt the same way and compare. Fast hashes like SHA-256 are far too quick to brute-force.',
        ],
        callout: { type: 'warn', text: 'Never invent your own password storage. Use your framework’s vetted implementation.' },
        badges: { db: { text: '$argon2id$v=19$…', tone: 'ok' } },
        metrics: { risk: good('low if leaked') },
      },
      {
        short: 'Sessions', tag: 'technique', title: 'Staying logged in: sessions or tokens',
        body: [
          '<b>Session</b>: the server stores a random session ID and sends it as an <code>HttpOnly; Secure</code> cookie. Easy to revoke — delete the row.',
          '<b>Token</b> (e.g. JWT): signed claims the server can verify without a lookup. Stateless, but hard to revoke early, so keep them short-lived and pair them with refresh tokens.',
        ],
        badges: {},
        flows: [rt(['user', 'app'], { count: 2, period: 2000, label: 'Cookie: sid=9f…' })],
        metrics: { method: 'session cookie' },
      },
      {
        short: 'MFA', tag: 'solution', title: 'Passwords leak — add a second factor',
        body: [
          'An attacker has your password from another site’s breach. With <b>multi-factor authentication</b>, they also need something you have: an authenticator app code, or better, a passkey / security key.',
          'Passkeys (WebAuthn) are phishing-resistant and remove passwords entirely.',
        ],
        show: ['user', 'app', 'db', 'attacker'], edges: [['user', 'app'], ['app', 'db'], ['attacker', 'app']],
        flows: [rt(['attacker', 'app'], { kinds: ['request', 'fail'], period: 2400, label: 'right password, no 2nd factor', labelTone: 'bad' }), rt(['user', 'app'], { period: 2400, delay: 1200 })],
        metrics: { method: 'password + MFA', risk: good('much lower') },
      },
      {
        short: 'SSO', tag: 'technique', title: 'Single sign-on with OpenID Connect',
        body: [
          '“Sign in with Google/Okta”: the app redirects you to an <b>identity provider</b>, you log in there, and it redirects back with a signed ID token that says who you are.',
          'The app never sees your password; companies get one place to enforce MFA and disable leavers. (OAuth 2.0 handles access; OIDC adds identity on top.)',
        ],
        show: ['user', 'app', 'db', 'idp'], edges: [['user', 'app'], ['user', 'idp'], ['app', 'idp'], ['app', 'db']],
        flows: [rt(['user', 'idp'], { period: 4200, label: 'log in at IdP' }), go(['user', 'app'], 'request', { period: 4200, delay: 2200, label: 'code → ID token' }), rt(['app', 'idp'], { period: 4200, delay: 2900, dur: 1100 })],
        metrics: { method: 'SSO (OIDC)' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Hash passwords with Argon2/bcrypt. Keep sessions in secure, HttpOnly cookies or use short-lived signed tokens. Add MFA — ideally passkeys.',
          'Prefer a battle-tested identity provider or library over rolling your own login.',
        ],
        callout: { type: 'key', text: 'Next: Authorization.' },
        show: ['user', 'app', 'db', 'idp'],
        flows: [rt(['user', 'app', 'db']), rt(['app', 'idp'], { delay: 1200 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Authorization
  authorization: {
    subtitle: 'Knowing who someone is isn’t enough — check what they may do, on every request.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'model', label: 'Model', icon: 'shield' },
      { id: 'leak', label: 'Data exposed', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'allowed' }, { kind: 'fail', label: 'denied / leaked' }],
    nodes: {
      user: { kind: 'client', x: 0, y: 0, label: 'Bob' },
      api: { kind: 'server', x: 7, y: 0, label: 'API' },
      db: { kind: 'db', x: 13, y: 0, label: 'Invoices' },
      policy: { kind: 'auth', x: 7, y: -8, label: 'Policy', icon: 'shield' },
    },
    learn: [
      { text: 'Broken object-level authorization (IDOR)', at: 0 },
      { text: 'Role-based access control', at: 1 },
      { text: 'Attribute and ownership checks', at: 2 },
      { text: 'Least privilege for services', at: 4 },
    ],
    steps: [
      {
        short: 'IDOR', tag: 'problem', title: 'Change one number, see someone else’s data',
        body: [
          'Bob is logged in and views <code>/invoices/1001</code>. He edits the URL to <code>/invoices/1002</code> — and sees Alice’s invoice.',
          'The API checked <i>who</i> Bob is, but not whether he may see <i>that</i> invoice. This is the most common API vulnerability.',
        ],
        show: ['user', 'api', 'db'], edges: [['user', 'api'], ['api', 'db']],
        flows: [rt(['user', 'api', 'db'], { kinds: ['request', 'request', 'fail', 'fail'], label: 'GET /invoices/1002', labelTone: 'bad' })],
        badges: { api: 'no ownership check' },
        metrics: { model: 'none', leak: bad('every invoice') },
      },
      {
        short: 'RBAC', tag: 'technique', title: 'Role-based access control',
        body: [
          'Assign users <b>roles</b> (viewer, editor, admin) and grant permissions to roles: “admins may delete invoices”.',
          'Simple to understand and audit. But roles alone can’t express “only <i>your own</i> invoices”.',
        ],
        show: ['user', 'api', 'db', 'policy'], edges: [['user', 'api'], ['api', 'db'], ['api', 'policy']],
        badges: { policy: { text: 'Bob: role=customer', tone: 'ok' } },
        flows: [rt(['api', 'policy'], { period: 2600, label: 'can customer read invoice?' })],
        metrics: { model: 'RBAC' },
      },
      {
        short: 'Ownership', tag: 'solution', title: 'Check the specific object',
        body: [
          'Authorize on attributes of the user <i>and</i> the resource: <code>invoice.customer_id == user.id</code>, or “same organisation”, or “during business hours” (<b>ABAC</b>).',
          'Simplest robust pattern: scope every query — <code>WHERE id = 1002 AND customer_id = :bob</code> — so another customer’s row is never even fetched.',
        ],
        badges: { policy: { text: 'owner check', tone: 'ok' } },
        flows: [rt(['user', 'api'], { kinds: ['request', 'fail'], period: 3000, label: '403 Forbidden' }), rt(['user', 'api', 'db'], { period: 3000, delay: 1500 })],
        metrics: { model: 'RBAC + ownership', leak: good('none') },
      },
      {
        short: 'Server-side', tag: 'technique', title: 'Enforce on the server, every time',
        body: [
          'Hiding a button in the UI isn’t security — anyone can call the API directly. Check permissions in the backend on <b>every</b> request, ideally in one shared middleware or policy engine (e.g. OPA, Cedar).',
          'Default to deny: anything not explicitly allowed is refused.',
        ],
        callout: { type: 'warn', text: 'Every new endpoint is a chance to forget the check. Centralise it and test it.' },
        flows: [rt(['user', 'api', 'policy'], { count: 2, period: 2400 })],
      },
      {
        short: 'Services', tag: 'technique', title: 'Least privilege for machines too',
        body: [
          'The reporting service only needs read access to invoices — so give it a read-only database user and an identity that can’t call the payments API.',
          'If it’s compromised, the damage is limited to what it was allowed to do.',
        ],
        badges: { db: { text: 'report_svc: SELECT only', tone: 'ok' } },
        flows: [rt(['api', 'db'], { period: 2400 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Authentication = who; authorization = what. Use roles for coarse rules and ownership/attribute checks for specific objects.',
          'Enforce on the server, centrally, deny by default — and give services only the permissions they need.',
        ],
        callout: { type: 'key', text: 'Next: Encryption & Secrets.' },
        badges: {},
        flows: [rt(['user', 'api', 'db']), rt(['api', 'policy'], { delay: 900 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Encryption
  encryption: {
    subtitle: 'Protect data on the wire and on disk, and keep keys and passwords out of your code.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'transit', label: 'In transit', icon: 'link' },
      { id: 'rest', label: 'At rest', icon: 'database' },
      { id: 'secrets', label: 'Secrets', icon: 'key' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'exposed' }],
    nodes: {
      user: { kind: 'client', x: 0, y: 0, label: 'you' },
      eve: { kind: 'client', x: 2, y: 8, label: 'eavesdropper' },
      lb: { kind: 'gateway', x: 6, y: 0, label: 'TLS', icon: 'lock' },
      app: { kind: 'server', x: 12, y: 0, label: 'App' },
      db: { kind: 'db', x: 18, y: 0, label: 'Database' },
      vault: { kind: 'auth', x: 12, y: -8, label: 'Secrets', sub: 'manager', icon: 'key' },
    },
    learn: [
      { text: 'TLS for data in transit', at: 1 },
      { text: 'Encryption at rest', at: 2 },
      { text: 'Secrets management', at: 3 },
      { text: 'Key rotation and envelope encryption', at: 4 },
    ],
    steps: [
      {
        short: 'Plaintext', tag: 'problem', title: 'Anyone on the path can read it',
        body: [
          'Over plain HTTP, every router, café Wi-Fi and ISP between you and the server can read and modify the traffic — passwords, cookies, card numbers.',
        ],
        show: ['user', 'eve', 'app'], edges: [['user', 'app'], ['eve', 'user']],
        flows: [rt(['user', 'app'], { label: 'password=hunter2', labelTone: 'bad' }), go(['user', 'eve'], 'fail', { period: 2400 })],
        metrics: { transit: bad('plaintext'), rest: '—', secrets: '—' },
      },
      {
        short: 'TLS', tag: 'solution', title: 'TLS: encrypt in transit',
        body: [
          'HTTPS wraps traffic in <b>TLS</b>: the server proves its identity with a certificate, then both sides agree on keys and encrypt everything.',
          'Terminate TLS at the edge/load balancer — and inside your network too (mTLS between services), so a foothold inside doesn’t mean reading everything.',
        ],
        show: ['user', 'eve', 'lb', 'app'], edges: [['user', 'lb'], ['lb', 'app']],
        flows: [rt(['user', 'lb', 'app'], { label: '🔒 TLS 1.3' })],
        metrics: { transit: good('TLS everywhere') },
      },
      {
        short: 'At rest', tag: 'technique', title: 'Encrypt at rest',
        body: [
          'Disks get lost, snapshots get shared, backups get copied. Turn on storage-level encryption for databases, volumes, buckets and backups — usually one setting in the cloud.',
          'For extra-sensitive fields (national IDs), encrypt in the application too, so even DB admins see ciphertext.',
        ],
        show: ['user', 'lb', 'app', 'db'], edges: [['user', 'lb'], ['lb', 'app'], ['app', 'db']],
        badges: { db: { text: 'AES-256 at rest', tone: 'ok' } },
        flows: [rt(['user', 'lb', 'app', 'db'])],
        metrics: { rest: good('encrypted') },
      },
      {
        short: 'Secrets', tag: 'problem', title: 'Keys in the code',
        body: [
          'The database password sits in <code>config.py</code>, committed to Git, visible to every developer and every laptop that cloned it — forever, in history.',
          'Fix: a <b>secrets manager</b> (Vault, AWS Secrets Manager). Apps fetch secrets at runtime using their own identity; access is logged and revocable.',
        ],
        show: ['user', 'lb', 'app', 'db', 'vault'], edges: [['user', 'lb'], ['lb', 'app'], ['app', 'db'], ['app', 'vault']],
        badges: { db: { text: 'AES-256 at rest', tone: 'ok' }, vault: { text: 'db/password', tone: 'ok' } },
        flows: [rt(['app', 'vault'], { period: 3000, label: 'fetch db/password' }), rt(['app', 'db'], { period: 3000, delay: 1500 })],
        metrics: { secrets: good('secrets manager') },
      },
      {
        short: 'Rotation', tag: 'technique', title: 'Rotate keys; use envelope encryption',
        body: [
          'Assume any secret may leak eventually. Rotate passwords and keys regularly and automatically, so a stolen one soon stops working.',
          '<b>Envelope encryption</b>: data is encrypted with data keys, which are themselves encrypted by a master key in a KMS that never leaves its hardware. Rotating the master key doesn’t require re-encrypting all your data.',
        ],
        badges: { vault: { text: 'rotated 2 h ago', tone: 'ok' } },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>TLS</b> for everything in transit (including internal). <b>Encryption at rest</b> for all storage and backups. <b>Secrets</b> in a manager, never in code.',
          'Rotate keys, use a KMS, and log who accesses what.',
        ],
        callout: { type: 'key', text: 'Next chapter: Shipping.' },
        badges: { db: { text: 'encrypted', tone: 'ok' } },
        flows: [rt(['user', 'lb', 'app', 'db']), rt(['app', 'vault'], { period: 4000, delay: 1000 })],
      },
    ],
  },
};
