import { home, file, state, at, all, observe, PROCESS_FIXTURES, DISK_FIXTURES } from '../linux-workplace-practice.mjs';
import { READY_APT } from '../../interactive/linux/src/lessons/_package-management.js';

const output = (name, pattern) => file(home + '/' + name, {}, pattern);
const catalog = { groups: { oldops: 2300 }, accounts: {
  mei: { uid: 1201, group: 'mei', home: '/home/mei', shell: '/bin/bash', groups: [], password: true },
} };
export const legacyPractice = [
  ['basics', 2, 'shell-environment', 'Record the shell’s working environment', 'Save the current directory and check the named shell variable.',
    ['pwd > current-dir.txt', 'printenv SHELL'], all(output('current-dir.txt', home), observe('printenv','/bin/bash')), 'uname -r'],
  ['basics', 3, 'kernel-cpu', 'Read CPU availability through the kernel', 'Ask an ordinary program for the number of CPUs available to it.',
    'nproc', observe('nproc','4'), 'uname -s'],
  ['commands', 4, 'manual-shape', 'Read the usage for ls', 'Find the synopsis and a valid listing option.',
    'ls --help', observe('ls','Usage:', '--all'), 'ls -a'],
  ['commands', 6, 'recap-handoff', 'Write a short Bash handoff report', 'Combine navigation, input selection and redirection.',
    ['cd projects', 'head -n 1 app.py > handoff.txt'], all(state('cwd',home + '/projects'), file(home + '/projects/handoff.txt',{},'hello from app.py')), 'pwd'],
  ['files', 7, 'recap-snapshot', 'Build a clean project snapshot', 'Create a release tree and keep the original app.',
    ['mkdir -p release/src','cp projects/app.py release/src/app.py'], all(output('release/src/app.py','hello from app.py'), output('projects/app.py','hello from app.py')), 'mkdir release'],
  ['users', 2, 'effective-mei', 'Run a single verification as Mei', 'Scope the identity switch to one command and return to Alex.',
    'sudo -u mei id -un', all(state('user','alex'),observe('id','mei')), 'id -un', catalog],
  ['users', 6, 'recap-account', 'Hand off an archived account snapshot', 'Document Mei’s local identity and lock its password.',
    ['getent passwd mei > account.txt','sudo usermod -L mei'], all(output('account.txt','mei:x:1201:'),state('accounts.mei.locked',true)), 'getent passwd mei', catalog],
  ['groups', 3, 'rename-ops', 'Rename the project group and keep its GID', 'Rename oldops to platform without recreating the group.',
    'sudo groupmod -n platform oldops', state('groups.platform',2300), 'getent group oldops', catalog],
  ['groups', 5, 'retire-ops', 'Remove the unused project group', 'Remove oldops while leaving the training user in place.',
    'sudo groupdel oldops', all({kind:'state',path:['groups','oldops'],absent:true},state('accounts.mei.uid',1201)), 'getent group oldops', catalog],
  ['groups', 6, 'recap-group', 'Create group access and capture the member record', 'Set up the handoff group and attach the correct existing account.',
    ['sudo groupadd -g 2400 handoff','sudo gpasswd -a mei handoff','getent group handoff > team.txt'], output('team.txt','handoff:x:2400:mei'), 'groups mei', catalog],
  ['permissions', 3, 'script-execute', 'Grant the owner permission to run the check script', 'Keep the rest of the permissions unchanged.',
    'chmod u+x checks.sh', file(home + '/checks.sh',{mode:'rwx------'}), 'chmod 600 checks.sh', {files:{[home+'/checks.sh']:['#!/bin/bash\necho ready\n','alex','rw-------']}}],
  ['permissions', 6, 'recap-read-access', 'Prepare a private directory with a group-readable handoff',
    'Set the initial mask for the directory and open only the needed group access once the handoff is ready.',
    ['umask 027', 'mkdir handoff', 'touch handoff/readme', 'chmod g+r handoff/readme'],
    all(file(home + '/handoff', { mode: 'rwxr-x---' }), file(home + '/handoff/readme', { mode: 'rw-r-----' })), 'mkdir handoff'],
  ['processes', 6, 'recap-pids', 'Document a worker while reducing its CPU priority', 'Record the selected PID before changing its scheduling weight.',
    ['ps -p 3120 -o pid,comm > worker.txt','renice -n 10 -p 3120'], all(output('worker.txt','3120'),at(['processes','3120','nice'],10)), 'ps -p 2930', PROCESS_FIXTURES],
  ['packages', 5, 'recap-package', 'Install the tree tool and record its package status', 'Verify the installed Debian record in the handoff.',
    ['sudo apt install -y tree','dpkg -l tree > tool-record.txt'], all({kind:'state',path:['packages','tree'],present:true},output('tool-record.txt','tree')), 'apt-cache search tree', READY_APT],
  ['disks', 5, 'recap-device', 'Give the isolated spare a GPT table', 'Initialize the correct device and leave the root disk mounted.',
    'sudo parted -s /dev/sdb mklabel gpt', all(state('blockDisks.sdb.table','gpt'),at(['blockDisks','sda','partitions','2','mount'],'/')), 'sudo parted -s /dev/sda mklabel gpt', DISK_FIXTURES],
];
