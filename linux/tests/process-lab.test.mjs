import test from 'node:test';
import assert from 'node:assert/strict';
import {processLab} from '../src/parts/process-lab.js';

const solutions = ['01','01','01','012','01','012','012','10','0123','012','0123','01234'];
solutions.forEach((path,i) => test('Process lab '+(i+1)+' reaches its goal and resets',()=>{
  const lab = processLab(i+1);
  const initial = lab.rows();
  const runs = Array.from(path,n=>lab.run(lab.commands[n]));
  assert.ok(runs.at(-1).solved);
  assert.ok(runs.slice(0,-1).every(r=>!r.solved));
  assert.deepEqual(processLab(i+1).rows(),initial);
}));

test('the job name alone is insufficient evidence',()=>{
  const lab = processLab(1);
  lab.run(lab.commands[0]);
  assert.equal(lab.run(lab.rows().find(row=>row.pid==='3120').command).solved,false);
  assert.equal(lab.run(lab.rows().find(row=>row.pid==='3190').command).solved,true);
});
test('ps supports the lesson aliases, sort order and wide output',()=>{
  const lab=processLab(3);
  const result=lab.run('ps -ww -p 3120,3190 -o pid,state,pcpu,args --sort=-pcpu');
  assert.match(result.out.split('\n')[1],/3190\s+R\s+87.2\s+python3 export.py test/);
});
test('timer changes state independently of the exports',()=>{
  const lab=processLab(6);
  const timer=()=>lab.rows().find(row=>row.name.startsWith('sleep'));
  lab.run(lab.commands[0]);
  assert.equal(timer().state,'Stopped');
  lab.run(lab.commands[1]);
  assert.equal(timer().state,'Sleeping');
  lab.run(lab.commands[2]);
  assert.equal(timer(),undefined);
  assert.equal(lab.rows().filter(row=>row.name.startsWith('python3')).length,2);
});
test('ending the timer early requires a reset',()=>{
  const lab=processLab(6);
  assert.match(lab.run(lab.commands[2]).hint,/Reset/);
});
test('a broad match loses the Monday export and never passes',()=>{
  const lab=processLab(7);
  assert.match(lab.run('pkill -x python3').hint,/Monday/);
  assert.ok(lab.commands.every(cmd=>!lab.run(cmd).solved));
});
test('the foreground job blocks commands until suspended',()=>{
  const lab=processLab(9);
  lab.run('fg %1');
  assert.equal(lab.rows().at(-1).state,'Foreground');
  assert.match(lab.run('jobs -l').err,/Ctrl\+Z/);
  lab.run('^Z');
  assert.equal(lab.rows().at(-1).state,'Stopped');
});
test('disown removes the job but preserves the simulated PID',()=>{
  const lab=processLab(10);
  const pid=lab.rows().at(-1).pid;
  lab.run('disown %1');
  assert.equal(lab.run('jobs -l').out,'');
  assert.ok(lab.rows().some(row=>row.pid===pid));
});
test('the approved exit produces cancellation evidence',()=>{
  const lab=processLab(11);
  lab.run(lab.commands[0]);
  lab.run(lab.commands[1]);
  assert.match(lab.run('tail -n 1 test.log').out,/cancelled/);
  assert.equal(lab.run(lab.commands[2]).out,'3120 python3 export.py monday');
});

test('a signal exercise cannot pass after terminating the other export',()=>{
 const lab=processLab(6);
 lab.run('kill -TERM 3190');
 assert.ok(lab.commands.every(command=>!lab.run(command).solved));
});
test('a stopped worker does not pass the renice-only exercise',()=>{
 const lab=processLab(8);
 lab.run('kill -STOP 3190');
 for(const i of [1,0]) assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('runaway handoff must read the cancellation log',()=>{
 const lab=processLab(11);
 for(const i of [0,1,2]) assert.equal(lab.run(lab.commands[i]).solved,false);
 assert.equal(lab.run(lab.commands[3]).solved,true);
});
test('a missing final PDF cannot pass the recap',()=>{
 const lab=processLab(12);
 lab.run('rm -f monday.pdf');
 assert.ok(lab.commands.every(command=>!lab.run(command).solved));
});
