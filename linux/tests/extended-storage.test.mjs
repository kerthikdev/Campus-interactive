import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';
import { FS_READY, FS_FULL } from '../src/lessons/_filesystem-management.js';
import { PARTS, LABS } from '../src/parts/extended-storage.js';
import { terminalSteps } from '../src/parts/terminal.js';

const counts={disks:9,filesystems:15,lvm:7};
for(const [id,count] of Object.entries(counts)) {
 test(id+' preserves exact step count and unique parts',()=>{
  assert.equal(PARTS[id].steps.length,count);
  const scenes=new Set();
  for(const step of PARTS[id].steps) {
   assert.ok(step.parts.length>=2);
   assert.ok(step.questions.length>=2);
   for(const p of step.parts) {
    assert.ok(!scenes.has(p.scene)); scenes.add(p.scene);
    assert.ok(p.label.length<=19,p.label);
    assert.ok(p.key.split(/\s+/).length<=15,p.key);
    for(const value of [...p.body,p.example,p.key])
     for(const sentence of value.split(/(?<=[.?!])\s/)) assert.ok(sentence.split(/\s+/).length<=27,sentence);
    assert.ok(terminalSteps(p.term).length);
    for(const line of p.term) assert.ok(line.length<=72,line);
    assert.equal(p.practice.choices.length,2);
    assert.ok(p.practice.choices.some(choice=>choice.label===p.practice.answer));
   }
  }
 });
 for(let n=1;n<=count;n++) test(id+' lab '+n+' solves in listed order and resets',()=>{
  const lab=LABS[id](n), initial=lab.status();
  assert.equal(lab.run('not-a-command').solved,false);
  assert.deepEqual(lab.status(),initial);
  const results=lab.commands.map(c=>lab.run(c));
  assert.ok(results.at(-1).solved,JSON.stringify(results.at(-1)));
  assert.ok(results.slice(0,-1).every(r=>!r.solved));
  assert.deepEqual(LABS[id](n).status(),initial);
 });
}
test('LVM growth changes both allocated and mounted capacity',()=>{
 const lab=LABS.lvm(5);
 assert.match(lab.status().at(-1),/5G/);
 for(const command of lab.commands) lab.run(command);
 assert.match(lab.status().at(-1),/7G/);
});
test('LVM snapshot retains origin and consumes distinct free space',()=>{
 const lab=LABS.lvm(6);
 let result;
 for(const command of lab.commands) result=lab.run(command);
 assert.match(result.out,/lvapp_snap lvapp 2G/);
 assert.match(lab.status()[1],/3G/);
});

test('mounted capacity records in lsblk agree with df in normal and full fixtures',()=>{
 for(const fixture of [FS_READY,FS_FULL]){
  const shell=createShell({fixtures:structuredClone(fixture)});
  const ls=shell.run('lsblk -o NAME,FSAVAIL,FSUSE% /dev/sda2');
  const df=shell.run('df -h /');
  assert.equal(ls.code,0);assert.equal(df.code,0);
  const a=ls.out.split('\n').at(-1).trim().split(/\s+/);
  const b=df.out.split('\n').at(-1).trim().split(/\s+/);
  assert.deepEqual(a.slice(1),b.slice(3,5),JSON.stringify({ls:ls.out,df:df.out}));
 }
});
test('lsof reports the process owner, not the sudo effective user',()=>{
 const lab=LABS.filesystems(12);
 let result;
 for(const cmd of lab.commands){
  result=lab.run(cmd);
  if(cmd.includes('lsof'))assert.match(result.out,/bash\s+2817\s+alex\s+cwd/);
 }
});
test('LVM verifies second spare and shows mounted LV before reporting usage',()=>{
 const vg=LABS.lvm(3);
 assert.ok(vg.commands.includes('lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS'));
 assert.ok(vg.commands.indexOf('lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINTS')<vg.commands.indexOf('sudo pvcreate /dev/sdc'));
 const lv=LABS.lvm(1);
 const result=lv.run(lv.commands[0]);
 assert.match(result.out,/vgdata-lvapp 5G ext4 \/mnt\/lvm-lab/);
 assert.match(result.out,/sda2 49G ext4 \//);
});
test('completed guided storage labs reject unknown commands without changing state',()=>{
 const lab=LABS.lvm(2);
 for(const cmd of lab.commands)lab.run(cmd);
 const final=lab.status();
 const bad=lab.run('unsupported');
 assert.equal(bad.code,127);
 assert.equal(bad.solved,false);
 assert.deepEqual(lab.status(),final);
});
test('tmpfs and XFS status tracks the active lesson target',()=>{
 const tmp=LABS.filesystems(6);
 assert.match(tmp.status().at(-1),/unmounted/);
 for(const cmd of tmp.commands){
  tmp.run(cmd);
  if(cmd.includes('mount -t tmpfs')) assert.match(tmp.status().at(-1),/Mounted/);
 }
 assert.match(tmp.status().at(-1),/unmounted/);
 const grow=LABS.filesystems(14);
 assert.deepEqual(grow.status().slice(1),['ext4 · 10G','XFS · 8G']);
 for(const cmd of grow.commands)grow.run(cmd);
 assert.deepEqual(grow.status().slice(1),['ext4 · 20G','XFS · 20G']);
});

test('disk evidence retains fdisk table, commit result and complete UUIDs',()=>{
 const table=PARTS.disks.steps[4].parts.flatMap(part=>part.term).join('\n');
 assert.match(table,/Device\s+Start\s+End/);
 assert.match(table,/\/dev\/sdb1\s+2048\s+20973567/);
 assert.match(table,/The partition table has been altered/);
 const ids=PARTS.disks.steps[7].parts.flatMap(part=>part.term).join('\n');
 assert.match(ids,/TYPE="ext4"/);
 assert.match(ids,/PARTUUID="76710759-e2c1-43e9-832f-c0a2211b0001"/);
 assert.match(PARTS.disks.steps[8].parts.flatMap(part=>part.term).join('\n'),/76710759-e2c1-43e9-832f-c0a2211b0001/);
});