import {test} from 'node:test';
import assert from 'node:assert/strict';
import {userLab} from '../src/parts/user-lab.js';

const routes = ['01','01','012','01','01','10','01','01','10','01','012'];
routes.forEach((route,i) => test('User Management lab '+(i+1)+' reaches its goal and resets',()=>{
  const lab = userLab(i+1);
  const initial = lab.status();
  assert.doesNotMatch(initial.join(' '), /undefined/);
  const results = Array.from(route,n=>lab.run(lab.commands[n]));
  assert.equal(results.at(-1).solved,true);
  assert.ok(results.slice(0,-1).every(r=>!r.solved));
  assert.deepEqual(userLab(i+1).status(),initial);
}));
test('only the approved restart works',()=>{
  const lab=userLab(5);
  assert.equal(lab.run(lab.commands[0]).code,0);
  assert.match(lab.run(lab.commands[1]).err,/not allowed/);
});
test('losing devs fails the check until the membership is restored',()=>{
  const lab=userLab(6);
  const run=i=>lab.run(lab.commands[i]);
  run(1);
  run(2);
  assert.equal(run(0).solved,false);
  run(3);
  run(1);
  assert.equal(run(0).solved,true);
});
