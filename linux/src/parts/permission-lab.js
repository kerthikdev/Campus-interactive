import { createShell } from '../shell/engine.js';

const home = '/srv/bulletin';
const original = 'Library opens Monday';
const correction = 'Doors open at nine';
const read = 'sudo -u ben cat headline';
const append = `sudo -u ben bash -c 'echo "${correction}" >> headline'`;
const preview = "sudo -u ben bash -c './preview'";
const review = 'sudo -u cy cat /srv/bulletin/proof';
const readProof = 'sudo -u ben cat proof';
const exercises = [
  ['Inspect the headline as administrator. Read it as Ben and try to append his correction. Reproduce the denial.',
    ['ls -l headline',read,append]],
  ['Try reading the headline as Ava, Ben and Cy. Find the two people who can read it.',
    ['sudo -u ava cat headline',read,'sudo -u cy cat headline']],
  ['Ben needs to browse the bulletin folder. Show that he can list it but cannot create extra.',
    ['ls -ld /srv/bulletin','sudo -u ben ls /srv/bulletin','sudo -u ben touch extra']],
  ['Add only group write to headline. Append Ben’s correction while keeping Ava’s first line.',
    [append,'chmod g+w headline',read]],
  ['Make preview executable by Ava and the press team only. Run it as Ben.',
    ['sudo -u ben cat preview','chmod ug+x preview',preview]],
  ['Give proof to ava:press. Give Ben read access without granting write, then read it as Ben.',
    ['chown ava:press proof','chmod g+r proof','sudo -u ben cat proof']],
  ['Set umask 027 before creating draft and issues. Check for file mode 640 and directory mode 750. Reset if they already exist.',
    ['umask 027','touch draft','mkdir issues','ls -ld draft issues']],
  ['Enable group inheritance on issues. Create monday as Ava and check that it belongs to press. Then test whether Ben can delete Ava’s idea in the sticky folder.',
    ['chmod g+s issues','sudo -u ava touch issues/monday','ls -l issues/monday','sudo -u ben rm -f submissions/idea']],
  ['Give Cy directory traversal and read access to proof. Read it as Cy, revoke both entries and retry the read.',
    ['setfacl -m u:cy:--x /srv/bulletin','setfacl -m u:cy:r-- proof',review,'setfacl -x u:cy proof','setfacl -x u:cy /srv/bulletin',readProof]],
  ['Sign off the bulletin. Confirm that Ben can append and run preview, that he cannot change proof, and that Cy cannot read it.',
    [append,preview,"sudo -u ben bash -c 'echo change >> proof'",review,readProof]],
];

function account(name,uid,groups) {
  return {uid,group:name,groups,home:'/home/'+name,shell:'/bin/bash'};
}

export function permissionLab(step) {
  const [goal,commands] = exercises[step-1];
  const files = {
    [home]:[null,'ava','rwxr-x---','press'],
    [home+'/headline']:[original+'\n','ava',step>4?'rw-rw----':'rw-r-----','press'],
  };
  if (step===5 || step===10) files[home+'/preview'] = ['#!/bin/sh\ncat headline\n','ava',step===5?'rw-r-----':'rwxr-x---','press'];
  if (step===6 || step>=9) files[home+'/proof'] = step===6 ? [original+'\n','root','rw-------','root'] : [original+'\n','ava','rw-r-----','press'];
  if (step===8) {
    files[home+'/issues'] = [null,'ava','rwxr-x---','press'];
    files[home+'/submissions'] = [null,'root','rwxrwx--T','press'];
    files[home+'/submissions/idea'] = ['First draft','ava','rw-r-----','press'];
  }
  const shell = createShell({fixtures:{
    cwd:home,user:step===7?'ava':'root',files,groups:{press:1500},
    accounts:{ava:account('ava',1001,['press']),ben:account('ben',1002,['press']),cy:account('cy',1003,[])},
  }});
  if (step===8) shell.run('umask 027'); // Use the preceding lesson's creation policy.
  const inspect = path => shell.inspect(home+'/'+path);
  const target = step===5?'preview':step===6 || step===9?'proof':'headline';
  const seen = new Set();
  const exact = (f, owner, group, mode) => f?.type==='file' && f.owner===owner && f.group===group && f.mode===mode;
  const aclClean = entry => !Object.keys(entry?.acl?.users ?? {}).length && !Object.keys(entry?.acl?.groups ?? {}).length;
  const directoryClean = () => { const d=shell.inspect(home); return d?.type==='dir' && d.owner==='ava' && d.group==='press' && d.mode==='rwxr-x---'; };
  const headlineClean = () => exact(inspect('headline'),'ava','press',step>4 || step===4?'rw-rw----':'rw-r-----') && aclClean(inspect('headline'));
  const proofClean = () => exact(inspect('proof'),'ava','press','rw-r-----') && aclClean(inspect('proof')) && inspect('proof').content===original+'\n';
  const previewClean = () => exact(inspect('preview'),'ava','press','rwxr-x---') && aclClean(inspect('preview')) && inspect('preview').content==='#!/bin/sh\ncat headline\n';
  let protectedChanged=false;
  let approvedMask=false;
  const has = (...indices) => indices.every(i=>seen.has(i));
  function check(command,result) {
    const i = commands.indexOf(command);
    const denied = /Permission denied|Operation not permitted/i.test(result.err || '');
    const ok = result.code===0;
    const file = inspect(target);
    if (!file || file.type!=='file' || protectedChanged || !directoryClean()) return false;
    const edited = file.content===original+'\n'+correction+'\n';
    if (![4,10].includes(step) && (inspect('headline')?.content!==original+'\n' || !headlineClean())) return false;
    if (step!==9 && !aclClean(shell.inspect(home))) return false;
    switch (step) {
      case 1:
        if ((i===0 || i===1) && ok || i===2 && denied) seen.add(i);
        return has(0,1,2);
      case 2:
        if ((i===0 || i===1) && result.out===original || i===2 && denied) seen.add(i);
        return has(0,1,2);
      case 3:
        if (i===0 && ok || i===1 && ok || i===2 && denied) seen.add(i);
        return has(0,1,2) && !inspect('extra');
      case 4: return headlineClean() && edited && i===2 && ok;
      case 5: return previewClean() && i===2 && result.out===original;
      case 6: return proofClean() && i===2 && result.out===original;
      case 7:
        if(i===0 && ok && !inspect('draft') && !inspect('issues')) approvedMask=true;
        if(i===1 && ok && approvedMask && shell.state.umask===0o027 && inspect('draft')?.mode==='rw-r-----') seen.add(1);
        if(i===2 && ok && approvedMask && shell.state.umask===0o027 && inspect('issues')?.mode==='rwxr-x---') seen.add(2);
        return approvedMask && has(1,2) && shell.state.umask===0o027 && exact(inspect('draft'),'ava','ava','rw-r-----') && inspect('issues')?.mode==='rwxr-x---' && inspect('issues')?.owner==='ava' && i===3 && ok;
      case 8:
        if (i===2 && ok && inspect('issues/monday')?.group==='press' || i===3 && denied) seen.add(i);
        return has(2,3) && inspect('issues')?.mode==='rwxr-s---' && exact(inspect('issues/monday'),'ava','press','rw-r-----') && inspect('submissions')?.mode==='rwxrwx--T' && inspect('submissions/idea')?.content==='First draft';
      case 9:
        if (i===2 && result.out===original && file.acl?.users.cy==='r--' && shell.inspect(home)?.acl?.users.cy==='--x') seen.add(2);
        if (i===2 && denied && aclClean(file) && aclClean(shell.inspect(home))) seen.add(6);
        return has(2,6) && i===5 && result.out===original && proofClean() && aclClean(shell.inspect(home));
      case 10:
        if (i===0 && ok || i===1 && result.out?.includes(correction) || (i===2 || i===3) && denied || i===4 && result.out===original) seen.add(i);
        return edited && has(0,1,2,3,4) && headlineClean() && proofClean() && previewClean();
    }
  }
  return {
    goal,commands,
    editable: [4,5,6].includes(step) ? target : null,
    status() {
      if (step===7) return ['umask '+shell.state.umask.toString(8).padStart(3,'0'),inspect('draft')?.mode || 'No draft',inspect('issues')?.mode || 'No issues'];
      if (step===8) return [inspect('issues')?.mode || '—',inspect('issues/monday')?.group || 'No monday',inspect('submissions/idea')?'Idea saved':'Idea removed'];
      if (step===9) return ['Cy','Path '+(shell.inspect(home)?.acl?.users.cy || '---'),'Proof '+(inspect('proof')?.acl?.users.cy || '---')];
      const f=inspect(target);
      return [f?.owner || 'Missing',f?.group || '—',f?.mode || '—'];
    },
    run(cmd) {
      const result = shell.run(cmd);
      if (!directoryClean() || step!==9 && !aclClean(shell.inspect(home))) protectedChanged=true;
      return {...result,solved:Boolean(check(cmd,result)),...(protectedChanged?{hint:'The newsroom directory was altered. Reset and preserve its permissions.'}:{})};
    },
  };
}
