import test from 'node:test';
import assert from 'node:assert/strict';
import { LABS, PARTS } from '../src/parts/extended-isolation.js';
const read=(lab,file)=>lab.run('cat "$LAB_CGROUP/lesson/'+file+'"').out;
const go=(lab,n=Infinity)=>lab.commands.slice(0,n).map(cmd=>lab.run(cmd));
for(let n=1;n<=10;n++)test('cgroup '+n+' model matches guided transcript and reset',()=>{
 const lab=LABS.cgroups(n),fresh=lab.status();
 const guided=PARTS.cgroups.steps[n-1].parts.flatMap(p=>p.term).join('\n').split(/^\$ /m).filter(Boolean).map(s=>s.trimEnd());
 const results=go(lab);
 assert.equal(results.at(-1).solved,true);
 for(let i=0;i<results.length;i++){
   assert.equal(results[i].code,0,lab.commands[i]);
   assert.equal(guided[i],[lab.commands[i],results[i].out].filter(Boolean).join('\n'));
 }
 assert.deepEqual(LABS.cgroups(n).status(),fresh);
});
test('membership requires known PID and newly created delegated child',()=>{
 const lab=LABS.cgroups(3),fresh=lab.status();
 assert.equal(lab.run('cat /proc/420/cgroup').out,'0::/lab/staging');
 assert.notEqual(lab.run(lab.commands[2]).code,0);
 assert.notEqual(lab.run('echo 1 > "$LAB_CGROUP/lesson/cgroup.procs"').code,0);
 assert.deepEqual(lab.status(),fresh);
 go(lab,2);
 assert.equal(read(lab,'cgroup.procs'),'');
 assert.equal(lab.run(lab.commands[2]).code,0);
 assert.equal(lab.run('cat /proc/420/cgroup').out,'0::/lab/lesson');
 assert.equal(lab.run('cat "$LAB_CGROUP/staging/cgroup.procs"').out,'');
 assert.equal(lab.run(lab.commands[3]).solved,true);
 assert.notEqual(lab.run('mkdir "$LAB_CGROUP/lesson"').code,0);
 assert.equal(read(lab,'cgroup.procs'),'420');
});
test('weight changes contended share, quota caps uncontended demand; counters advance',()=>{
 const lab=LABS.cgroups(4);
 assert.match(lab.run('lab-sample cpu 100000 100000').out,/usage_delta_usec 50000/);
 go(lab,3);
 assert.match(lab.run('lab-sample cpu 100000 100000').out,/usage_delta_usec 66666/);
 assert.match(lab.run('lab-sample cpu 100000 0').out,/usage_delta_usec 100000/);
 for(const cmd of lab.commands.slice(3,5))assert.equal(lab.run(cmd).code,0);
 assert.match(lab.run('lab-sample cpu 100000 0').out,/usage_delta_usec 50000/);
 assert.equal(lab.run(lab.commands.at(-1)).solved,true);
 const stat=read(lab,'cpu.stat');
 assert.match(stat,/usage_usec 266666/);
 assert.notEqual(lab.run('lab-sample cpu 999999999 0').code,0);
 assert.equal(read(lab,'cpu.stat'),stat);
});
test('memory pressure increments high events; cap rejects fictional excess without OOM claim',()=>{
 const lab=LABS.cgroups(5);
 go(lab,3);
 assert.match(lab.run('lab-sample memory 100').out,/104857600/);
 assert.match(read(lab,'memory.events'),/high 4/);
 assert.match(lab.run('lab-sample memory 140').out,/rejected/);
 assert.equal(read(lab,'memory.current'),'104857600');
 assert.match(read(lab,'memory.events'),/max 1\noom 0\noom_kill 0/);
 assert.notEqual(lab.run('echo 1 > "$LAB_CGROUP/lesson/memory.max"').code,0);
 assert.equal(read(lab,'memory.max'),'134217728');
});
test('device limits account for completed requests and task cap accounts rejections',()=>{
 const io=LABS.cgroups(6),pids=LABS.cgroups(7);
 let r=io.run('lab-sample io 2097152 200');
 assert.match(r.out,/read_bytes 1048576\nread_operations 100\ndeferred_operations 100/);
 assert.match(read(io,'io.stat'),/rbytes=1048576 .*rios=100/);
 assert.notEqual(io.run('lab-sample io 100 0').code,0);
 r=pids.run('lab-sample pids 12');
 assert.match(r.out,/admitted_tasks 10\nrejected_tasks 2\npids.current 16/);
 assert.match(pids.run('lab-sample pids 2').out,/admitted_tasks 0\nrejected_tasks 2/);
 assert.equal(read(pids,'pids.current'),'16');assert.equal(read(pids,'pids.events'),'max 6');
});
test('managed service weight and membership remain distinct from manual hierarchy',()=>{
 const lab=LABS.cgroups(8);
 assert.equal(lab.run('systemctl show lesson-worker.service -p CPUWeight').out,'CPUWeight=100');
 assert.notEqual(lab.run('sudo systemctl set-property lesson-worker CPUWeight=200').code,0);
 go(lab,2);
 assert.equal(lab.run(lab.commands.at(-1)).out,'CPUWeight=200');
 assert.equal(read(lab,'cpu.weight'),'100');
 assert.equal(LABS.cgroups(8).run('systemctl show lesson-worker.service -p CPUWeight').out,'CPUWeight=100');
});
test('cpu snapshots advance only on guided managed group sample; extra reads do not count',()=>{
 const lab=LABS.cgroups(9),f=lab.status(),cmd=lab.commands[1];
 assert.match(lab.run(cmd).out,/usage_usec 200000/);
 assert.deepEqual(lab.status(),f);
 assert.equal(lab.run(lab.commands[0]).code,0);
 assert.equal(lab.run(cmd).out.split('\n')[0],'usage_usec 200000');
 assert.equal(lab.run('cat /proc/420/cgroup').out,'0::/lesson.slice/lesson-worker.service');
 assert.equal(lab.run(cmd).out.split('\n')[0],'usage_usec 350000');
 assert.equal(lab.run(cmd).out.split('\n')[0],'usage_usec 350000');
 assert.match(read(lab,'cpu.stat'),/usage_usec 0/);
});
