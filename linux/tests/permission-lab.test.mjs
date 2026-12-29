import { test } from 'node:test';
import assert from 'node:assert/strict';
import { permissionLab } from '../src/parts/permission-lab.js';
import { createShell } from '../src/shell/engine.js';

const paths = ['012','012','012','102','12','012','0123','0123','0123425','01234'];
paths.forEach((path,index) => test('Permissions lab '+(index+1)+' can be completed and reset',()=>{
  const host = permissionLab(index+1);
  const initial = host.status();
  const results = Array.from(path,n=>host.run(host.commands[n]));
  assert.equal(results.at(-1).solved,true);
  assert.ok(results.slice(0,-1).every(r=>!r.solved));
  assert.deepEqual(permissionLab(index+1).status(),initial);
}));

for (const mode of ['rwxrwx--T','rwxrwxrwt']) {
  test('sticky directory protects other owners with '+mode,()=>{
    const shell = createShell({fixtures:{files:{
      '/shared':[null,'root',mode,'alex'],
      '/shared/idea':['Test','root'],
      '/shared/mine':['Draft','alex'],
    }}});
    assert.match(shell.run('rm -f /shared/idea').err,/Operation not permitted/);
    assert.equal(shell.run('rm -f /shared/mine').code,0);
  });
}

test('Ben needs group write and must preserve the original text',()=>{
  const host = permissionLab(4);
  assert.match(host.run(host.commands[0]).err,/Permission denied/);
  host.run('chmod g+w headline');
  assert.equal(host.status()[2],'rw-rw----');
  host.run(host.commands[0]);
  assert.equal(host.run(host.commands[2]).out,'Library opens Monday\nDoors open at nine');
});

test('Cy needs both access entries and must lose both at handover',()=>{
  const host = permissionLab(9);
  const run = i=>host.run(host.commands[i]);
  run(1);
  assert.match(run(2).err,/Permission denied/);
  run(0);
  assert.equal(run(2).out,'Library opens Monday');
  run(3);
  assert.equal(run(2).solved,false);
  run(4);
  assert.equal(run(2).solved,false);
  assert.equal(run(5).solved,true);
});

test('signoff cannot pass if Ben loses the read-only proof',()=>{
  const lab=permissionLab(10);
  lab.run('chmod 600 proof');
  for (const command of lab.commands) assert.equal(lab.run(command).solved,false);
});
test('ending the guest review must preserve Ben’s access',()=>{
  const lab=permissionLab(9);
  lab.run('chmod 600 proof');
  for(const i of [0,1,2,3,4,2,5]) assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('granting unrelated directory write never solves the file-only change',()=>{
  const lab=permissionLab(4);
  lab.run('chmod 777 /srv/bulletin');
  for(const i of [1,0,2]) assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('setgid example retains the preceding umask',()=>{
  const lab=permissionLab(8);
  lab.run(lab.commands[0]); lab.run(lab.commands[1]);
  assert.match(lab.run(lab.commands[2]).out,/-rw-r-----.*press/);
});
