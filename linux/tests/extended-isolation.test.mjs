import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, LABS } from '../src/parts/extended-isolation.js';

const counts={namespaces:9,cgroups:10,containers:7,automation:6};
for(const [id,count] of Object.entries(counts)) {
  test(id+' preserves exact steps and renders distinct parts',()=>{
    const lesson=PARTS[id];
    assert.equal(lesson.steps.length,count);
    const all=lesson.steps.flatMap(s=>s.parts);
    assert.equal(new Set(all.map(p=>p.scene)).size,all.length);
    for(const s of lesson.steps) {
      assert.ok(s.parts.length>=2 && s.questions.length>=2,s.title);
      for(const p of s.parts) {
        assert.ok(p.label.length<=19,p.label);
        assert.ok(p.key.split(/\s+/).length<=15,p.key);
        for(const text of [...p.body,p.example,p.key])
          for(const line of text.split(/(?<=[.?!])\s/)) assert.ok(line.split(/\s+/).length<=27,line);
        for(const line of p.term) assert.ok(line.length<=72,line);
        assert.ok(['route','state','list','tree'].includes(p.visual[0]));
        assert.equal(p.practice.choices.length,2);
        assert.ok(p.practice.choices.some(c=>c.label===p.practice.answer));
      }
      for(const q of s.questions) assert.ok(q.options.includes(q.answer)&&q.why);
    }
  });
  for(let n=1;n<=count;n++) test(id+' '+n+' is solvable, isolated and resettable',()=>{
    const lab=LABS[id](n);
    const fresh=lab.status();
    assert.ok(lab.commands.length>=2);
    const unknown=lab.run('touch /tmp/host-mutation');
    assert.notEqual(unknown.code,0);
    assert.equal(unknown.solved,false);
    assert.deepEqual(lab.status(),fresh);
    if(lab.commands.at(-1)!==lab.commands[0]) {
      assert.equal(lab.run(lab.commands.at(-1)).solved,false);
      assert.deepEqual(lab.status(),fresh);
    }
    const results=lab.commands.map(cmd=>lab.run(cmd));
    assert.equal(results.at(-1).solved,true);
    assert.ok(results.slice(0,-1).every(r=>!r.solved));
    assert.deepEqual(LABS[id](n).status(),fresh);
  });
}

test('replaying a prior mutation never reports a new execution or advances the sandbox',()=>{
 const lab=LABS.containers(2);
 for(const command of lab.commands.slice(0,4))assert.equal(lab.run(command).code,0);
 const stopped=lab.status();
 const duplicateStart=lab.run('docker start lesson-demo');
 assert.notEqual(duplicateStart.code,0);assert.equal(duplicateStart.solved,false);
 assert.deepEqual(lab.status(),stopped);
 for(const command of lab.commands.slice(4))lab.run(command);
 const final=lab.status();
 assert.notEqual(lab.run('docker rm lesson-demo').code,0);
 assert.equal(lab.run('unlisted-command').solved,false);
 assert.deepEqual(lab.status(),final);
});
test('all isolation labs refuse unsupported commands after completion',()=>{
 for(const [id,lesson] of Object.entries(PARTS))for(let i=1;i<=lesson.steps.length;i++){
  const lab=LABS[id](i);for(const command of lab.commands)lab.run(command);
  const state=lab.status(),result=lab.run('unlisted-command');
  assert.notEqual(result.code,0);assert.equal(result.solved,false);
  assert.deepEqual(lab.status(),state);
 }
});
test('cgroup child controllers and preloaded rootless image are explicit',()=>{
 const group=LABS.cgroups(2);
 const observations=group.commands.map(c=>group.run(c).out);
 assert.ok(observations.includes('/sys/fs/cgroup/lab'));
 assert.equal(observations.filter(o=>o==='cpu io memory pids').length,2);
 const podman=LABS.containers(6);
 assert.ok(podman.commands.includes('IMAGE=docker.io/library/nginx:1.27'));
 assert.ok(podman.commands.some(c=>c.includes('podman run --pull=never')&&c.includes('$IMAGE')));
});
