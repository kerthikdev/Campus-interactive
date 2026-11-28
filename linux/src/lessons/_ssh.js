import { walkthrough } from './_walkthrough.js';
import { sshSceneIds } from '../scenes/ssh.js';

const local = ['Client', 'Local computer'];
const remote = ['Server', 'lab.example.com'];
const connect = 'ssh student@lab.example.com';
const key = ['Private key', 'Stays on client'];
const publicKey = ['Public key', 'May be shared'];
const alias = ['Host alias', 'lab'];
const testKey = 'ssh -o BatchMode=yes -o PreferredAuthentications=publickey lab true';

const lesson = walkthrough('ssh', 'Verify a server, authenticate a user and move files over an encrypted SSH connection.', [
  ['lanes', 'SSH encrypts session traffic between the client and server. The endpoints can read that data, while a network observer sees ciphertext and can still see connection metadata.', 'Verify the server host key before using a new connection.', [
    ['Endpoints', 'Identify the client and the intended remote server.', [local, remote]],
    ['Start', 'The client opens a connection to the SSH daemon.', [local, remote, ['Connect', 'Start SSH']], connect, null, 'send'],
    ['Verify host', 'Verify the server’s host key using the trusted fingerprint for the lab.', [local, remote, ['Host key', 'Verify fingerprint']]],
    ['Encrypted', 'After key exchange, session data carried over the transport is encrypted.', [local, remote, ['Encrypted channel', 'Ciphertext on wire', 'good']], null, null, 'send'],
    ['Session', 'Once authenticated, the client can work at a remote prompt.', [local, remote, ['Remote shell', 'After login']]],
  ]],
  ['rows', 'The host key authenticates the server. Public-key authentication or another permitted method then authenticates the user.', 'If an unexpected host key change appears, stop and verify the change through a trusted channel.', [
    ['Connect', 'Open SSH as the student account on the lab server.', [remote], connect],
    ['Host check', 'Compare an unfamiliar host fingerprint with a trusted copy before accepting it.', [['Host key', 'Matches trusted fingerprint', 'good'], remote]],
    ['Authenticate', 'The server authenticates the student account using an allowed method.', [['Host key', 'Server verified'], ['User authentication', 'Student account']]],
    ['Prompt', 'The prompt now belongs to the remote session.', [['Local prompt', 'Client'], ['Remote prompt', 'Server shell', 'good']]],
    ['Run remotely', 'Run hostname on the server and read the returned name.', [['Remote command', 'hostname'], ['Result source', 'Remote server']], connect + ' hostname'],
  ]],
  ['branch', 'An SSH key pair has a private signing key and a public verification key. Create an Ed25519 key in the lab and protect the private file with a passphrase.', 'Install only the public key in authorized_keys. The private key remains on the client.', [
    ['Generate', 'Create a key pair on the client.', [['ssh-keygen', 'Create key pair']], 'ssh-keygen -t ed25519'],
    ['Separate', 'The private key stays local. The public key can be distributed.', [['Key pair', 'Generated locally'], key, publicKey]],
    ['Install', 'Install the public key in the remote account’s authorized_keys using an existing login method.', [['Remote account', 'student'], key, ['Public key', 'authorized_keys', 'good']], 'ssh-copy-id -i ~/.ssh/id_ed25519.pub student@lab.example.com'],
    ['Prove', 'The client signs session-bound data. The server verifies it with the public key.', [['Signed request', 'Proof of possession'], key, ['Verification', 'Public key']],
      'ssh -i ~/.ssh/id_ed25519 student@lab.example.com', null, 'signature'],
    ['Verify', 'Test login using public-key authentication and confirm that the key file was never transmitted.', [['Authenticated', 'Public-key proof', 'good'], key, ['Server stores', 'Public key only']]],
  ]],
  ['lanes', 'The position of the host prefix determines the direction of an scp copy. Keep the destination name explicit when an overwrite would matter.', 'Both directions use the SSH transport. A successful copy leaves the source in place.', [
    ['Source', 'Begin with notes.txt on the client.', [['Local notes.txt', 'Source'], ['Remote folder', 'Student home']]],
    ['Upload', 'Copy notes.txt to the remote home directory.', [['Local notes.txt', 'Source remains'], ['Remote folder', 'Receiving copy']], 'scp notes.txt student@lab.example.com:notes.txt', null, 'send-file'],
    ['Both copies', 'Verify the remote copy while the local source remains.', [['Local notes.txt', 'Still present'], ['Remote copy', 'notes.txt present', 'good']], connect + ' ls -l notes.txt'],
    ['Download', 'Copy the remote file back under a different local name.', [['Local copy', 'notes-copy.txt'], ['Remote file', 'notes.txt remains']], 'scp student@lab.example.com:notes.txt notes-copy.txt', null, 'receive-file'],
    ['Verify', 'Inspect both local filenames after the download.', [['Local original', 'notes.txt'], ['Local download', 'notes-copy.txt', 'good']], 'ls -l notes.txt notes-copy.txt'],
  ]],
  ['panes', 'Inside SFTP, cd changes the remote directory and lcd changes the local directory. get downloads and put uploads.', 'Check pwd and lpwd before transferring if the paths on either side are unclear.', [
    ['Connect', 'Open an interactive SFTP session over SSH.', [['Client home', 'Local files'], ['Server home', 'Remote files']], 'sftp student@lab.example.com'],
    ['Change folder', 'Move only the remote pane into the existing reports directory.', [['Local folder', 'Unchanged'], ['Remote folder', 'reports/']], 'sftp> cd reports'],
    ['Download', 'Copy report.txt from the remote pane into the current local folder.', [['Local folder', 'Receives report.txt'], ['Remote reports/', 'report.txt stays']], 'sftp> get report.txt', null, 'receive-file'],
    ['Upload', 'Copy local notes.txt to the remote reports directory.', [['Local folder', 'notes.txt stays'], ['Remote reports/', 'Receives notes.txt']], 'sftp> put notes.txt', null, 'send-file'],
    ['Verify', 'Ask SFTP to report the local and remote working directories.', [['Local directory', 'lpwd'], ['Remote path', 'pwd']], 'sftp> lpwd\nsftp> pwd'],
  ]],
  ['stack', 'A Host alias in ~/.ssh/config applies client settings such as HostName, User and IdentityFile. Server policy lives in sshd_config.', 'Keep the original admin session open and verify a second key-only login before tightening or reloading server policy.', [
    ['Alias', 'Use Host lab as the shortcut in the client configuration.', [alias]],
    ['Expand', 'Inspect the resolved client configuration. The alias selects the lab hostname, student account and local key.', [alias, ['HostName and User', 'student@lab.example.com'], ['IdentityFile', '~/.ssh/id_ed25519']], 'ssh -G lab'],
    ['Validate', 'On the server, run the SSH daemon’s configuration test before a reload.', [['Current session', 'Leave open'], ['Config check', 'sshd -t']], 'sudo sshd -t'],
    ['Second session', 'From another client terminal, test that public-key login succeeds independently.', [['Current session', 'Keep connected'], ['Second session', 'Test key-only login']], testKey],
    ['Harden', 'After the second key login succeeds, stage the policy changes and validate again before reloading.', [['Password login', 'PasswordAuthentication no'], ['Direct root login', 'PermitRootLogin no'], ['Validate again', 'Before reload', 'good']], 'sudo sshd -t'],
    ['After reload', 'Confirm another fresh key login while the original administration session remains open. Check the effective interactive authentication policy too.', [['Original session', 'Keep as recovery'], ['New session', 'Confirm key login', 'good']], testKey],
  ]],
  ['trail', 'SSH gives you one transport for remote commands and secure file transfer. The server key check and the user authentication check are separate.', 'Keep a verified route back into the server when changing login policy.', [
    ['Trust', 'Verify which server you are connecting to.', [['Trust host', 'Host key']]],
    ['Authenticate', 'Use the chosen account and authentication method.', [['Trust host', 'Host key'], ['User auth', 'User key']]],
    ['Transfer', 'Use scp or SFTP after authentication.', [['Trust host', 'Verified'], ['User auth', 'User key'], ['Transfer', 'SSH channel']], 'sftp student@lab.example.com'],
    ['Configure', 'Confirm the alias resolves and test server policy changes with another session.', [['Alias', 'ssh -G'], ['Test policy', 'sshd -t'], ['Retry login', 'Second session']], 'ssh -G lab'],
  ]],
]);

export const ssh = { ...lesson, steps: lesson.steps.map((step, index) => ({ ...step, sshScene: sshSceneIds[index] })) };
