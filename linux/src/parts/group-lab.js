import { createShell } from '../shell/engine.js';

const plan = '/srv/launch/plan';
const edit = 'sudo -u ravi bash -c "echo tested >> ' + plan + '"';
const read = 'sudo -u ravi cat ' + plan;
const exercises = [
  ['As Ravi, inspect the plan, then try adding your test result. Reproduce the denial.',
    ['ls -l /srv/plan', 'echo tested >> /srv/plan', 'id -Gn']],
  ['Find Asha’s teams, then check who is listed in docs.',
    ['id -Gn asha', 'getent group docs', 'id -Gn ravi']],
  ['Create release with the lab GID 1500. Verify that the new group is empty.',
    ['getent group release', 'sudo groupadd -g 1500 release', 'id -Gn ravi']],
  ['Give Asha release access and verify she still has docs. Try replacing the list and repairing it.',
    ['sudo usermod -aG release asha', 'id -Gn asha', 'sudo usermod -G release asha', 'sudo usermod -aG docs asha']],
  ['Ravi was added to release after signing in. Compare his saved and current groups, open a new group shell and check it.',
    ['id -Gn ravi', 'id -Gn', 'newgrp release', 'id -gn', 'exit']],
  ['Assign the plan to release, rename the group to launch, then read the plan as Ravi. Watch its GID.',
    ['sudo chgrp release /srv/plan', 'sudo groupmod -n launch release', 'ls -l /srv/plan', 'sudo -u ravi cat /srv/plan']],
  ['Let Ravi append his result. Check that the plan still denies Mei access.',
    [edit, 'sudo chmod g+w '+plan, 'sudo cat '+plan, 'sudo -u mei cat '+plan]],
  ['Archive this last file. Transfer ownership and restrict writes before removing launch. Check that the group is gone.',
    ['sudo chown root:archive '+plan, 'sudo chmod 640 '+plan, 'sudo groupdel launch', 'getent group launch']],
  ['Verify the handover. Read the archived plan as administrator, test Ravi’s access and confirm Asha kept docs.',
    ['sudo cat '+plan, read, 'id -Gn asha']],
];

function person(name,uid,groups) {
  return {uid, group:name, groups, home:'/home/'+name, shell:'/bin/bash'};
}

export function groupLab(step) {
  const [goal,commands] = exercises[step-1];
  const team = step >= 7 ? 'launch' : 'release';
  const path = step >= 7 ? plan : '/srv/plan';
  const groups = {docs:1400};
  if (step >= 4 && step <= 8) groups[team] = 1500;
  if (step >= 8) groups.archive = 1600;
  const archived = step === 9;
  const files = {};
  if (step>=7) files['/srv/launch'] = step===7 ?
    [null,'root','rwxrws---','launch'] : [null,'root','rwxr-x---','archive'];
  files[path] = [
    step>=8 ? 'version-one\ntested\n' : 'version-one\n',
    archived ? 'root' : 'asha',
    step===8 ? 'rw-rw----' : 'rw-r-----',
    archived ? 'archive' : step>=7 ? team : 'asha',
  ];
  const shell = createShell({fixtures:{
    user: [1,5].includes(step) ? 'ravi' : 'alex',
    groups, files,
    accounts:{
      asha:person('asha',1001, step>=5 && step<=7 ? ['docs',team] : ['docs']),
      ravi:person('ravi',1002,step>=5 && step<=7 ? [team] : []),
      mei:person('mei',1003,[]),
    },
  }});
  const s = shell.state;
  // Simulate a shell that predates the administrator's membership change.
  if (step===5) s.sessionGroups = ['ravi'];
  const seen = new Set();
  const file = () => shell.inspect(path);
  const intact = () => file()?.content==='version-one\ntested\n';
  const archivedFile = () => file()?.owner==='root' && file().group==='archive' && file().mode==='rw-r-----' && intact();
  const archivedDirectory=()=>{const folder=shell.inspect('/srv/launch');return folder?.owner==='root'&&folder.group==='archive'&&folder.mode==='rwxr-x---';};
  const member=(name,group)=>s.accounts[name]?.group===group||s.accounts[name]?.groups.includes(group);
  function solved(cmd,result) {
    const ok = result.code===0;
    const denied = /Permission denied/i.test(result.err || '');
    if (ok) seen.add(cmd);
    switch (step) {
      case 1: return seen.has(commands[0]) && cmd===commands[1] && denied;
      case 2: return seen.has(commands[0]) && cmd===commands[1] && result.out.includes('asha');
      case 3: return cmd===commands[0] && result.out==='release:x:1500:';
      case 4: return cmd===commands[1] && ['docs','release'].every(g=>s.accounts.asha.groups.includes(g));
      case 5:
        if(cmd===commands[0] && result.out==='ravi release') seen.add('saved-membership');
        if(cmd===commands[1] && result.out==='ravi') seen.add('old-session');
        return cmd===commands[3] && result.out==='release' && seen.has('saved-membership') && seen.has('old-session') && member('ravi','release');
      case 6: return cmd===commands[3] && ok && result.out==='version-one' && file()?.owner==='asha' && file().group==='launch' && file().mode==='rw-r-----' && s.groups.launch===1500 && member('ravi','launch') && member('asha','launch');
      case 7: {
        const folder=shell.inspect('/srv/launch');
        return cmd===commands[3] && denied && intact() && seen.has(edit) && file()?.mode==='rw-rw----' && file()?.owner==='asha' && file()?.group==='launch' && member('ravi','launch') && !member('mei','launch') &&
          folder?.owner==='root' && folder.group==='launch' && folder.mode==='rwxrws---';
      }
      case 8: return cmd===commands[3] && s.groups.launch===undefined && archivedFile() && archivedDirectory();
      case 9:
        if (cmd===read && denied) seen.add('private');
        return seen.has(commands[0]) && seen.has('private') && seen.has(commands[2]) && archivedFile() && archivedDirectory() && member('asha','docs') && !member('ravi','archive');
    }
  }
  return {
    goal,commands,
    status() {
      const f=file(), a=s.accounts.asha;
      if (step===5) return ['Ravi','Saved · '+s.accounts.ravi.groups.join(' '),'Shell · '+s.sessionGroups.join(' ')];
      if (step>=2 && step<=4) return ['Asha',a.groups.join(' ') || 'No teams',s.groups.release ? 'release · '+s.groups.release : 'No release'];
      return [f?.owner || 'Missing',f ? f.group+' · '+(s.groups[f.group] ?? 'unmapped') : '—',f?.mode || '—'];
    },
    run(cmd) {
      if (step===8 && cmd===commands[2] && !archivedFile()) {
        return {code:1,err:'Lab check: archive the file with mode 640 before retiring launch.',solved:false};
      }
      const result = shell.run(cmd);
      return {...result,solved:Boolean(solved(cmd,result))};
    },
  };
}
