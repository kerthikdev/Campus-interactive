import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupLab } from '../src/parts/group-lab.js';

const solutions = ['01','01','10','01','0123','013','103','0123','012'];
for (const [i, path] of solutions.entries()) {
  test('Group Management step '+(i+1)+' can be solved and reset',()=>{
    const lab = groupLab(i+1);
    const initial = lab.status();
    const results = Array.from(path, n => lab.run(lab.commands[n]));
    assert.ok(results.at(-1).solved);
    assert.ok(results.slice(0,-1).every(r=>!r.solved));
    assert.deepEqual(groupLab(i+1).status(),initial);
  });
}

test('replacing supplementary groups fails the handover until docs is restored',()=>{
  const lab = groupLab(4);
  lab.run('sudo usermod -G release asha');
  assert.equal(lab.run('id -Gn asha').solved,false);
  lab.run('sudo usermod -aG docs asha');
  assert.equal(lab.run('id -Gn asha').solved,true);
});

test('a fresh group shell leaves the parent unchanged',()=>{
  const lab = groupLab(5);
  assert.equal(lab.run('id -Gn ravi').out,'ravi release');
  assert.equal(lab.run('id -Gn').out,'ravi');
  lab.run('newgrp release');
  assert.equal(lab.run('id -gn').out,'release');
  lab.run('exit');
  assert.equal(lab.run('id -gn').out,'ravi');
});

test('a renamed group still owns the file with GID 1500',()=>{
  const lab = groupLab(6);
  lab.run('sudo chgrp release /srv/plan');
  assert.equal(lab.status()[1],'release · 1500');
  lab.run('sudo groupmod -n launch release');
  assert.equal(lab.status()[1],'launch · 1500');
  assert.match(lab.run('ls -l /srv/plan').out,/launch/);
  assert.equal(lab.run('sudo -u ravi cat /srv/plan').out,'version-one');
});

test('the edit must succeed while the outsider remains blocked',()=>{
  const lab = groupLab(7);
  assert.match(lab.run(lab.commands[0]).err,/Permission denied/);
  assert.equal(lab.run(lab.commands[3]).solved,false);
  lab.run(lab.commands[1]);
  assert.equal(lab.run(lab.commands[0]).code,0);
  assert.equal(lab.run(lab.commands[2]).out,'version-one\ntested');
  assert.equal(lab.run(lab.commands[3]).solved,true);
});
