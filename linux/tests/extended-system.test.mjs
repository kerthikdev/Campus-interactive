import test from 'node:test';
import assert from 'node:assert/strict';
import {PARTS,LABS} from '../src/parts/extended-system.js';
import {operationScenes} from '../src/parts/operations-scenes.js';
import {terminalSteps} from '../src/parts/terminal.js';
import {expandLesson} from '../src/lessons/_expanded.js';
import boot from '../src/lessons/ch14-boot.js';
import kernel from '../src/lessons/ch15-kernel.js';
import swap from '../src/lessons/ch16-swap.js';
import backup from '../src/lessons/ch17-backup.js';
const authored={...boot,...kernel,...swap,...backup};
const counts={boot:7,kernel:6,swap:6,backup:6};
for(const [id,lesson] of Object.entries(PARTS)){
 test(id+' keeps authored step order and animations',()=>{
  assert.equal(lesson.steps.length,counts[id]);assert.equal(lesson.steps.length,expandLesson(id,authored[id]).steps.length);
  const scenes=operationScenes(lesson),parts=lesson.steps.flatMap(s=>s.parts);
  assert.equal(Object.keys(scenes).length,parts.length);
  for(const part of parts){
   assert.ok(part.label.length<=19,part.label);
   assert.ok(part.key.split(/\s+/).length<=15,part.key);
   assert.ok(terminalSteps(part.term).length,part.label);
   for(const line of part.term)assert.ok(line.length<=72,line);
   for(const text of [...part.body,part.example,part.key])
    for(const sentence of text.split(/(?<=[.?!])\s/))assert.ok(sentence.split(/\s+/).length<=27,sentence);
   assert.equal(part.practice.choices.length,2);
   assert.ok(part.practice.choices.some(c=>c.label===part.practice.answer));
  }
  for(const s of lesson.steps){assert.ok(s.parts.length>=2);assert.ok(s.questions.length>=2);for(const q of s.questions)assert.ok(q.options.includes(q.answer));}
 });
 lesson.steps.forEach((_,i)=>test(id+' '+(i+1)+' sandbox solves and resets',()=>{
  const lab=LABS[id](i+1),initial=lab.status();
  assert.ok(lab.commands.length>=2);
  const rejected=lab.run('unlisted arbitrary command');assert.notEqual(rejected.code,0);assert.equal(rejected.solved,false);
  assert.deepEqual(lab.status(),initial);
  let last;
  for(const [n,command] of lab.commands.entries()){
   last=lab.run(command);assert.equal(last.code,0,command+': '+JSON.stringify(last));
   assert.equal(last.solved,n===lab.commands.length-1);
  }
  assert.equal(last.solved,true);
  assert.deepEqual(LABS[id](i+1).status(),initial);
 }));
}
test('virtual module and sysctl changes affect the simulated host',()=>{
 const lab=LABS.kernel(4);
 assert.equal(lab.run(lab.commands[0]).code,0);
 assert.equal(lab.run(lab.commands[1]).code,0);
 assert.doesNotMatch(lab.run(lab.commands[2]).out,/overlay/);
 assert.equal(lab.run(lab.commands[3]).code,0);
 assert.match(lab.run(lab.commands[4]).out,/overlay/);
 const tune=LABS.kernel(5);tune.run(tune.commands[0]);tune.run(tune.commands[1]);
 assert.match(tune.status()[2],/30/);tune.run(tune.commands[2]);tune.run(tune.commands[3]);assert.match(tune.status()[2],/60/);
});
test('virtual swap is activated and safely retired',()=>{
 const lab=LABS.swap(6);
 for(const cmd of lab.commands.slice(0,4))assert.equal(lab.run(cmd).code,0);
 assert.match(lab.status()[2],/Areas 1/);
 assert.match(lab.run(lab.commands[4]).out,/finalswap/);
 lab.run(lab.commands[5]);lab.run(lab.commands[6]);assert.doesNotMatch(lab.run(lab.commands[7]).out,/finalswap/);
});
test('backup comparison succeeds on actual virtual extracted bytes',()=>{
 const lab=LABS.backup(6);
 for(const cmd of lab.commands.slice(0,-1))assert.equal(lab.run(cmd).code,0);
 assert.equal(lab.run(lab.commands.at(-1)).out,'');
});

test('all system labs reject arbitrary commands after completion without altering the final state',()=>{
 for(const [id,lesson] of Object.entries(PARTS))for(let i=1;i<=lesson.steps.length;i++){
  const lab=LABS[id](i);for(const command of lab.commands)lab.run(command);
  const state=lab.status();
  for(const command of ['unlisted arbitrary command',lab.commands[0]]){
   const result=lab.run(command);if(command==='unlisted arbitrary command')assert.notEqual(result.code,0,id+' '+i);
   // Completed exercises permit bounded state-derived reads but never a
   // new mutation or a false pass. The snapshot must remain unchanged.
   assert.equal(result.solved,false);assert.deepEqual(lab.status(),state);
  }
 }
});
test('swap reports RAM totals and active swap from the sandbox state',()=>{
 const empty=LABS.swap(1).run('free -h');
 assert.match(empty.out,/^\s*total\s+used\s+free/m);
 assert.match(empty.out,/^Mem:\s+7\.7Gi/m);
 assert.match(empty.out,/^Swap:\s+0B\s+0B\s+0B/m);
 const lab=LABS.swap(6);
 for(const c of lab.commands.slice(0,5))assert.equal(lab.run(c).code,0);
 const active=lab.run('free -h');
 assert.match(active.out,/^Mem:\s+7\.7Gi/m);
 assert.match(active.out,/^Swap:\s+64Mi\s+0B\s+64Mi/m);
});
test('backup previews every archived member and the same planned sync changes',()=>{
 const archive=LABS.backup(2);archive.run(archive.commands[0]);
 assert.deepEqual(archive.run(archive.commands[1]).out.split('\n'),
  ['project/','project/report.txt','project/settings.ini']);
 const sync=LABS.backup(4);
 const dry=sync.run(sync.commands[0]);assert.match(dry.out,/>f\+{9} report\.txt/);
 assert.deepEqual(sync.run(sync.commands[1]).out,dry.out);
 assert.equal(sync.run(sync.commands[2]).solved,true);
});

test('boot snapshots derive guided transcript evidence from the same virtual state',()=>{
 for(const [index,entry] of PARTS.boot.steps.entries()){
  const lab=LABS.boot(index+1);
  const expected=entry.parts.flatMap(p=>terminalSteps(p.term));
  assert.deepEqual(lab.commands,expected.map(x=>x.command));
  for(const [i,command] of lab.commands.entries()){
   const result=lab.run(command);
   assert.equal(result.code,0,'boot '+(index+1)+' '+command);
   assert.equal(result.out??'',expected[i].output.join('\n'));
   assert.equal(result.solved,i===lab.commands.length-1);
  }
 }
});
test('boot firmware query distinguishes UEFI and the separate legacy recovery snapshot',()=>{
 const efi=LABS.boot(2),initial=efi.status();
 assert.match(efi.run('efibootmgr -v').out,/BootCurrent: 0001/);
 assert.deepEqual(efi.status(),initial); // out-of-order exploration does not advance
 assert.match(efi.run('findmnt /boot/efi').out,/vfat/);
 assert.deepEqual(efi.status(),initial);
 const bios=LABS.boot(6),before=bios.status();
 assert.notEqual(bios.run('ls /sys/firmware/efi').code,0);
 assert.match(bios.run('efibootmgr -v').err,/EFI variables are not supported/);
 assert.deepEqual(bios.status(),before);
});
test('GRUB saved entry changes only after evidence and never changes the running release',()=>{
 const lab=LABS.boot(3),initial=lab.status(),set="sudo grub-set-default 'advanced>linux-40'";
 const saved='sudo grub-editenv /boot/grub/grubenv list';
 assert.match(lab.run(saved).out,/saved_entry=linux-45/);
 assert.equal(lab.run(set).solved,false);
 assert.notEqual(lab.run(set).code,0);
 assert.notEqual(lab.run('sudo reboot').code,0);
 assert.deepEqual(lab.status(),initial);
 const split=lab.commands.indexOf(set);
 for(const cmd of lab.commands.slice(0,split))assert.equal(lab.run(cmd).code,0);
 const beforeSet=lab.status();
 assert.equal(lab.run(set).code,0);
 assert.notEqual(lab.status()[2],beforeSet[2]);
 assert.match(lab.status()[2],/Saved 6\.8\.0-40 \| Running 6\.8\.0-45/);
 const afterSet=lab.status();
 assert.equal(lab.run('uname -r').out,'6.8.0-45-generic');
 assert.deepEqual(lab.status(),afterSet); // recheck is exploratory until saved entry is verified
 assert.match(lab.run(saved).out,/advanced>linux-40/);
 assert.equal(lab.run('uname -r').solved,true);
 assert.notEqual(lab.run(set).code,0);
 assert.match(LABS.boot(3).status()[2],/Saved 6\.8\.0-45/);
});
test('default target mutation preserves currently active graphical and multi-user units',()=>{
 const lab=LABS.boot(5),set='sudo systemctl set-default multi-user.target',
  active='systemctl list-units --type=target --state=active';
 const start=lab.status();
 assert.notEqual(lab.run(set).code,0);
 assert.notEqual(lab.run('sudo systemctl isolate multi-user.target').code,0);
 assert.deepEqual(lab.status(),start);
 assert.equal(lab.run('systemctl get-default').out,'graphical.target');
 const before=lab.run(active).out;
 assert.match(before,/graphical.target\s+loaded active/);
 assert.match(before,/multi-user.target\s+loaded active/);
 assert.equal(lab.run(set).code,0);
 assert.equal(lab.run('systemctl get-default').out,'multi-user.target');
 const observed=lab.run(active);
 assert.equal(observed.out,before);
 assert.equal(observed.solved,true);
 assert.match(lab.status()[2],/Default multi-user \| Active graphical/);
 assert.match(LABS.boot(5).status()[2],/Default graphical/);
});
test('recovery snapshots expose read-only root, distinct failed unit details and scoped journal',()=>{
 const lab=LABS.boot(6),initial=lab.status();
 assert.notEqual(lab.run('sudo mount -o remount,rw /').code,0);
 assert.deepEqual(lab.status(),initial);
 assert.equal(lab.run('findmnt -no OPTIONS /').out,'ro,relatime');
 assert.match(lab.run('systemctl --failed').out,/data.mount/);
 assert.match(lab.run('systemctl show local-fs.target -p Requires -p After').out,/Requires=data.mount/);
 const show=lab.run('systemctl show data.mount -p What -p Where -p ActiveState');
 assert.match(show.out,/Where=\/data/);
 assert.match(show.out,/ActiveState=failed/);
 assert.match(lab.run('journalctl -b -u data.mount -n 3 --no-pager').out,/device not found/);
 const after=lab.status();
 assert.notEqual(lab.run('sudo systemctl restart data.mount').code,0);
 assert.equal(lab.run('findmnt -no OPTIONS /').out,'ro,relatime');
 assert.deepEqual(lab.status(),after);
 const recap=LABS.boot(7),start=recap.status();
 assert.match(recap.run('systemctl --failed').out,/backup.mount/);
 assert.doesNotMatch(recap.run('systemctl --failed').out,/data.mount/);
 assert.notEqual(recap.run('journalctl -b -u data.mount -n 3 --no-pager').code,0);
 assert.deepEqual(recap.status(),start);
});

test('kernel, swap and backup transcripts match actual bounded state queries',()=>{
 for(const id of ['kernel','swap','backup'])for(const [i,entry] of PARTS[id].steps.entries()){
  const lab=LABS[id](i+1),expected=entry.parts.flatMap(p=>terminalSteps(p.term));
  assert.deepEqual(lab.commands,expected.map(x=>x.command));
  for(const [n,command] of lab.commands.entries()){
   const result=lab.run(command);
   assert.equal(result.code,0,id+'/'+(i+1)+': '+command);
   assert.equal(result.out??'',expected[n].output.join('\n'),id+'/'+(i+1)+': '+command);
   assert.equal(result.solved,n===lab.commands.length-1);
  }
 }
});
test('kernel installed image inspection cannot change the running kernel or advance a future checkpoint',()=>{
 const lab=LABS.kernel(2),initial=lab.status();
 assert.match(lab.run('ls /boot/vmlinuz*').out,/6\.8\.0-50-generic/);
 assert.deepEqual(lab.status(),initial);
 assert.notEqual(lab.run('sudo reboot').code,0);
 assert.equal(lab.run('uname -r').out,'6.8.0-45-generic');
 assert.match(lab.run('ls /boot/vmlinuz*').out,/6\.8\.0-50-generic/);
 assert.equal(lab.run('uname -s').out,'Linux');
 assert.match(lab.status()[1],/^2\//);
});
test('module metadata remains installed when overlay is unloaded; busy ext4 cannot be removed',()=>{
 const lab=LABS.kernel(4),initial=lab.status();
 assert.match(lab.run('sudo modprobe -r ext4').err,/in use/);
 assert.notEqual(lab.run('sudo modprobe -r overlay').code,0);
 assert.deepEqual(lab.status(),initial);
 assert.equal(lab.run(lab.commands[0]).code,0);
 assert.equal(lab.run('sudo modprobe -r overlay').code,0);
 assert.match(lab.status()[2],/overlay unloaded/);
 assert.match(lab.run('modinfo -F filename overlay').out,/overlay\.ko$/);
 assert.notEqual(lab.run('sudo modprobe -r ext4').code,0);
 assert.doesNotMatch(lab.run('lsmod').out,/overlay/);
 assert.equal(lab.run('sudo modprobe overlay').code,0);
 assert.match(lab.run('lsmod').out,/overlay/);
 assert.match(LABS.kernel(4).status()[2],/overlay loaded/);
});
test('sysctl runtime value is independent of persistent configuration and rejects unauthorized values',()=>{
 for(const id of ['kernel','swap']){
  const lab=LABS[id](id==='kernel'?5:4),initial=lab.status();
  assert.notEqual(lab.run('sudo sysctl -w vm.swappiness=30').code,0);
  assert.notEqual(lab.run('sysctl -w vm.swappiness=30').code,0);
  assert.notEqual(lab.run('sudo sysctl -w vm.swappiness=201').code,0);
  assert.deepEqual(lab.status(),initial);
  assert.equal(lab.run('sysctl vm.swappiness').out,'vm.swappiness = 60');
  assert.equal(lab.run('sudo sysctl -w vm.swappiness=30').out,'vm.swappiness = 30');
  const changed=lab.status();
  assert.equal(lab.run('cat /etc/sysctl.d/99-lab.conf').out,'vm.swappiness = 60');
  assert.equal(lab.run('cat /proc/sys/vm/swappiness').out,'30');
  assert.deepEqual(lab.status(),changed);
  assert.equal(lab.run('sysctl vm.swappiness').out,'vm.swappiness = 30');
  assert.equal(lab.run('sudo sysctl -w vm.swappiness=60').out,'vm.swappiness = 60');
  assert.match(lab.status()[2],/swappiness 60 \| saved 60/);
  assert.equal(LABS[id](id==='kernel'?5:4).status()[2],initial[2]);
 }
});
test('swap signature, private file permissions and active areas require distinct verified actions',()=>{
 const partition=LABS.swap(2),before=partition.status();
 assert.match(partition.run('sudo mkswap /dev/vda2').err,/Protected mounted/);
 assert.match(partition.run('sudo swapon /dev/vdb2').err,/No valid swap signature/);
 assert.deepEqual(partition.status(),before);
 partition.run('lsblk -f');
 assert.notEqual(partition.run('blkid /dev/vdb2').code,0);
 assert.equal(partition.run('sudo mkswap /dev/vdb2').code,0);
 assert.match(partition.run('blkid /dev/vdb2').out,/TYPE="swap"/);
 assert.equal(partition.run('swapon --show').out,'');
 assert.equal(partition.run('sudo swapon /dev/vdb2').code,0);
 assert.match(partition.run('swapon --show').out,/partition 1G 0B/);
 assert.equal(LABS.swap(2).run('swapon --show').out,'');
 const file=LABS.swap(3);
 assert.notEqual(file.run('sudo mkswap swapfile').code,0);
 assert.equal(file.run('fallocate -l 128M swapfile').code,0);
 assert.match(file.run('sudo mkswap swapfile').err,/0600/);
 assert.notEqual(file.run('chmod 777 swapfile').code,0);
 assert.equal(file.run('chmod 600 swapfile').code,0);
 assert.match(file.run("stat -c '%a %s %n' swapfile").out,/^600 134217728/);
 assert.equal(file.run('sudo mkswap swapfile').code,0);
 assert.equal(file.run('sudo swapon swapfile').code,0);
 assert.match(file.run('swapon --show').out,/swapfile file 128M/);
});
test('pressure snapshot shows resident swap and interval paging, and refuses insufficient-headroom swapoff',()=>{
 const lab=LABS.swap(5),initial=lab.status();
 assert.match(lab.run('swapon --show').out,/partition 1G 256M/);
 assert.match(lab.run('free -h').out,/128Mi/);
 const rate=lab.run('vmstat 1 3').out;
 assert.match(rate,/262160\s+122752\s+16\s+32/);
 assert.match(rate,/262160\s+122880\s+0\s+0/);
 assert.match(lab.run('sudo swapoff /dev/vdb2').err,/Insufficient memory/);
 assert.notEqual(lab.run('blkid /dev/vda2').code,0);
 assert.deepEqual(lab.status(),initial);
 assert.match(lab.run('swapon --show').out,/partition 1G 256M/);
});
test('backup manifest has distinct captured revisions and member extraction is read-only',()=>{
 const lab=LABS.backup(1),initial=lab.status();
 assert.equal(lab.run('tar -xOf backups/full-001.tar project/report.txt').out,'Campus bulletin draft');
 assert.equal(lab.run('tar -xOf backups/increment-002.tar project/report.txt').out,'Campus bulletin verified');
 assert.equal(lab.run('tar -xOf backups/full-001.tar project/settings.ini').out,'mode=draft');
 assert.equal(lab.run('tar -xOf backups/increment-003.tar project/settings.ini').out,'mode=practice');
 assert.notEqual(lab.run('tar -xOf backups/increment-002.tar project/settings.ini').code,0);
 assert.equal(lab.run('cat project/report.txt').out,'Campus bulletin verified');
 assert.deepEqual(lab.status(),initial);
});
test('backup mutations require exact checkpoints, dry run preserves data and both restored files match',()=>{
 const lab=LABS.backup(4),before=lab.status();
 assert.notEqual(lab.run('rsync -ai project/ mirror/').code,0);
 assert.match(lab.run('ls mirror').out,/keep.txt/);
 assert.doesNotMatch(lab.run('ls mirror').out,/report.txt/);
 assert.deepEqual(lab.status(),before);
 const plan=lab.run(lab.commands[0]).out;
 assert.doesNotMatch(lab.run('ls mirror').out,/report.txt/);
 assert.equal(lab.run(lab.commands[1]).out,plan);
 assert.match(lab.run('ls mirror').out,/keep.txt/);
 assert.equal(lab.run('diff project/settings.ini mirror/settings.ini').out,'');
 assert.equal(lab.run(lab.commands[2]).solved,true);
 assert.notEqual(lab.run('rsync -ai project/ mirror/').code,0);
 const restore=LABS.backup(6),fresh=restore.status();
 assert.notEqual(restore.run('tar -xzf final.tar.gz -C final-test').code,0);
 assert.notEqual(restore.run('tar -tf final.tar.gz').code,0);
 assert.deepEqual(restore.status(),fresh);
 for(const c of restore.commands.slice(0,-1))assert.equal(restore.run(c).code,0);
 assert.equal(restore.run(restore.commands.at(-1)).solved,true);
 assert.equal(restore.run('diff project/report.txt final-test/project/report.txt').out,'');
 assert.equal(restore.run('diff project/settings.ini final-test/project/settings.ini').out,'');
 assert.notEqual(restore.run('tar -czf final.tar.gz project/').code,0);
 assert.notEqual(LABS.backup(6).run('tar -tf final.tar.gz').code,0);
});
