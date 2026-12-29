import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, LABS } from '../src/parts/extended-networking.js';
import { terminalSteps } from '../src/parts/terminal.js';

const expected = { networking:8, ssh:7, scripting:7, scheduling:6 };
for (const [id,count] of Object.entries(expected)) {
  test(id + ': exact topic count and complete part data', () => {
    const lesson = PARTS[id];
    assert.equal(lesson.steps.length,count);
    const scenes = lesson.steps.flatMap(s=>s.parts.map(p=>p.scene));
    assert.equal(new Set(scenes).size,scenes.length);
    for (const step of lesson.steps) {
      assert.ok(step.parts.length>=2 && step.questions.length>=2);
      for (const part of step.parts) {
        assert.ok(part.label.length<=19 && part.title && part.example);
        assert.ok(part.key.split(/\s+/).length<=15,part.key);
        for(const sentence of [...part.body,part.example,part.key].flatMap(s=>s.split(/(?<=[.?!])\s/))) assert.ok(sentence.split(/\s+/).length<=27,sentence);
        assert.ok(part.term.every(line=>line.length<=72),part.term.join('\n'));
        assert.ok(terminalSteps(part.term).length);
        assert.ok(part.practice.choices.some(c=>c.label===part.practice.answer));
      }
    }
  });
  for(let index=1;index<=count;index++) {
    test(id+' step '+index+' validates and resets',()=>{
      const lab=LABS[id](index);
      const initial=lab.status();
      const bad=lab.run('outside training');
      assert.equal(bad.code,127);
      assert.equal(bad.solved,false);
      assert.deepEqual(lab.status(),initial);
      if(lab.commands[1]!==lab.commands[0]) {
        assert.equal(lab.run(lab.commands[1]).solved,false);
        assert.deepEqual(lab.status(),initial);
      }
      for(const [i,command] of lab.commands.entries()) {
        const result=lab.run(command);
        assert.equal(result.solved,i===lab.commands.length-1,JSON.stringify({id,index,command,result}));
      }
      assert.equal(lab.status().at(-1),'Verified');
      assert.deepEqual(LABS[id](index).status(),initial);
    });
  }
}

test('remote SSH report checks quote tilde for the remote shell',()=>{
 for(const step of [4,7]){
  const command=LABS.ssh(step).commands.find(text=>text.includes('ls -l'));
  assert.match(command,/'ls -l ~\/incoming\/report\.txt'$/);
 }
});
test('profile activation and recap check the runtime address',()=>{
 for(const step of [3,8]){
  const lab=LABS.networking(step);
  assert.ok(lab.commands.includes('ip addr'));
  for(const command of lab.commands){
   const result=lab.run(command);
   if(command==='ip addr')assert.match(result.out,/inet 192\.168\.1\.20\/24/);
  }
 }
});
test('at queue uses the virtual scheduler and removes the created job',()=>{
 const lab=LABS.scheduling(4);
 const [create,check,cancel,checkEmpty]=lab.commands;
 assert.match(create,/at 14:30 tomorrow$/);
 assert.match(lab.run(create).out,/job 1 at Thu Nov 26/);
 assert.match(lab.run(check).out,/^1\s+Thu Nov 26/);
 assert.equal(lab.run(cancel).code,0);
 assert.equal(lab.run(checkEmpty).out,'');
 const bad=lab.run('unknown');
 assert.equal(bad.solved,false);
 assert.equal(bad.code,127);
});
test('replaying old network exercises never claims a fresh result',()=>{
 const lab=LABS.networking(3);
 const first=lab.commands[0];
 assert.equal(lab.run(first).code,0);
 const replay=lab.run(first);
 assert.equal(replay.code,1);
 assert.equal(replay.solved,false);
 assert.equal(replay.out,undefined);
});
test('cron exercise redirects output and separates dispatch from recorded health log',()=>{
 const lab=LABS.scheduling(3);
 assert.ok(lab.commands.includes('cat cron.health'));
 assert.ok(lab.commands.includes('crontab cron.health'));
 for(const cmd of lab.commands){
  const result=lab.run(cmd);
  if(cmd==='crontab -l') assert.match(result.out,/>> \/home\/alex\/health\.log 2>&1/);
  if(cmd==='cat /home/alex/health.log') assert.equal(result.out,'ready');
 }
});

test('nmcli saves policy separately from runtime address; activation applies saved state', () => {
 const lab=LABS.networking(3), initial=lab.status();
 assert.match(initial[0],/auto off/);
 assert.match(initial[1],/192\.168\.1\.30/);
 assert.match(lab.run('ip -br addr show dev eth0').out,/192\.168\.1\.30\/24/);
 assert.equal(lab.run('nmcli -g connection.autoconnect connection show lab').out,'no');
 assert.deepEqual(lab.status(),initial);
 const [show,modify,up,verify,addr]=lab.commands;
 assert.equal(lab.run(show).code,0);
 assert.equal(lab.run(modify).code,0);
 assert.equal(lab.run('nmcli -g connection.autoconnect connection show lab').out,'yes');
 assert.match(lab.run('ip -br addr show dev eth0').out,/192\.168\.1\.30/);
 assert.match(lab.status()[0],/auto on/);
 assert.match(lab.status()[1],/192\.168\.1\.30/);
 assert.equal(lab.run(up).code,0);
 assert.match(lab.run('ip -br addr show dev eth0').out,/192\.168\.1\.20\/24/);
 assert.match(lab.run(verify).out,/lab   yes/);
 assert.equal(lab.run(addr).solved,true);
 assert.deepEqual(LABS.networking(3).status(),initial);
});

test('virtual route lookup differentiates local subnet and default gateway', () => {
 const lab=LABS.networking(2), before=lab.status();
 const local=lab.run('ip route get 192.168.1.44');
 assert.match(local.out,/192\.168\.1\.44 dev eth0 src 192\.168\.1\.20/);
 assert.doesNotMatch(local.out,/ via /);
 assert.equal(local.solved,false);
 assert.deepEqual(lab.status(),before);
 for(const cmd of lab.commands) lab.run(cmd);
 assert.equal(lab.status().at(-1),'Verified');
});

test('scp and SFTP create the virtual report; wrong remote paths remain absent', () => {
 const exists="ssh lab-server 'test -f ~/incoming/report.txt'";
 const missing="ssh lab-server 'ls -l ~/incoming/missing.txt'";
 const scp=LABS.ssh(4), initial=scp.status();
 assert.equal(scp.run(exists).code,1);
 assert.equal(scp.run(missing).code,2);
 assert.deepEqual(scp.status(),initial);
 assert.equal(scp.run(scp.commands[0]).code,0);
 const copied=scp.run(exists);
 assert.equal(copied.code,0);
 assert.equal(copied.solved,false);
 assert.match(scp.status()[1],/128 B/);
 assert.equal(scp.run(missing).code,2);
 assert.match(scp.run(scp.commands[1]).out,/128 Nov 25 report.txt/);
 assert.equal(LABS.ssh(4).run(exists).code,1);
 const sftp=LABS.ssh(5);
 assert.equal(sftp.run(exists).code,1);
 for(const cmd of sftp.commands) sftp.run(cmd);
 assert.equal(sftp.run(exists).code,0);
 assert.equal(sftp.run(missing).code,2);
 assert.equal(sftp.status().at(-1),'Verified');
 assert.equal(LABS.ssh(5).run(exists).code,1);
});

test('virtual key creation changes key metadata without producing credentials', () => {
 const lab=LABS.ssh(3);
 assert.equal(lab.run('test -f ~/.ssh/training').code,1);
 assert.equal(lab.run(lab.commands[0]).code,0);
 assert.equal(lab.run('test -f ~/.ssh/training').code,0);
 assert.match(lab.run('ls -l ~/.ssh/training').out,/^-rw-------/);
 assert.match(lab.status()[0],/Virtual key pair present/);
 assert.equal(lab.run(lab.commands[1]).code,0);
 assert.match(lab.run(lab.commands[2]).out,/training-fingerprint/);
 assert.equal(LABS.ssh(3).run('test -f ~/.ssh/training').code,1);
});

test('quoted filenames and function arguments are evaluated, never award goal progress', () => {
 const condition=LABS.scripting(3), before=condition.status().at(-1);
 assert.equal(condition.run("bash check.sh 'Campus report.txt'").out,'found');
 const wrong=condition.run("bash check.sh 'No such file.txt'");
 assert.equal(wrong.out,'missing');
 assert.equal(wrong.solved,false);
 assert.equal(condition.status().at(-1),before);
 for(const cmd of condition.commands) condition.run(cmd);
 assert.equal(condition.status().at(-1),'Verified');
 const greet=LABS.scripting(5);
 assert.equal(greet.run('bash greet.sh "Night Shift"').out,'Hello, Night Shift');
 assert.equal(greet.run('bash greet.sh Night Shift').out,'Hello, Night');
 assert.equal(greet.run("bash greet.sh '$NAME'").out,'Hello, $NAME');
 assert.equal(greet.run('bash greet.sh "$(uname)"').code,127);
 assert.match(greet.status().at(-1),/Checks 0\//);
 for(const cmd of greet.commands) greet.run(cmd);
 assert.equal(greet.status().at(-1),'Verified');
});

test('dry-run never creates files and exit-status goal requires the intended invocation', () => {
 const lab=LABS.scripting(6);
 assert.equal(lab.run('test -f published.txt').code,1);
 assert.equal(lab.run('cat safe.sh').code,0);
 assert.equal(lab.run('bash -n safe.sh').code,0);
 assert.match(lab.status()[0],/Syntax valid/);
 assert.equal(lab.run('bash safe.sh draft.txt').out,'Would publish: draft.txt');
 assert.match(lab.status().at(-1),/Checks 2\//);
 assert.equal(lab.run('bash safe.sh report.txt').out,'Would publish: report.txt');
 assert.equal(lab.run('bash safe.sh').code,1);
 const displaced=lab.run('echo $?');
 assert.equal(displaced.out,'1');
 assert.equal(displaced.solved,false);
 assert.equal(lab.run('bash safe.sh report.txt').solved,false);
 const done=lab.run('echo $?');
 assert.equal(done.out,'0');
 assert.equal(done.solved,true);
 assert.equal(lab.run('test -f published.txt').code,1);
 assert.match(lab.status()[1],/no writes/);
});

test('installing a crontab does not dispatch work until the virtual clock matches', () => {
 const lab=LABS.scheduling(2), initial=lab.status();
 assert.equal(lab.run('lab-cron table').code,1);
 assert.equal(lab.run('lab-cron journal').out,'');
 assert.equal(lab.run('lab-clock advance 9h').code,1);
 assert.deepEqual(lab.status(),initial);
 assert.equal(lab.run(lab.commands[0]).code,1);
 assert.equal(lab.run(lab.commands[1]).code,0);
 assert.match(lab.run('lab-cron table').out,/^0 23/);
 assert.equal(lab.run('lab-cron journal').out,'');
 assert.match(lab.status()[1],/cron runs 0/);
 assert.equal(lab.run(lab.commands[2]).solved,true);
 const tick=lab.run('lab-clock advance 9h');
 assert.equal(tick.code,0);assert.equal(tick.solved,false);
 assert.match(tick.out,/2026-11-25 23:00 UTC/);
 assert.match(lab.run('lab-cron journal').out,/backup: dry-run only/);
 assert.equal(lab.run('test -f /home/alex/backup.tar').code,1);
 assert.match(lab.status()[1],/cron runs 1/);
 assert.equal(lab.run('lab-clock advance 9h').code,1);
 assert.deepEqual(LABS.scheduling(2).status(),initial);
});

test('health job evidence requires the saved expression, virtual tick and actual virtual log', () => {
 const lab=LABS.scheduling(3), start=lab.status();
 assert.equal(lab.run('test -f /home/alex/health.log').code,1);
 assert.equal(lab.run('lab-cron journal').out,'');
 assert.equal(lab.run('lab-clock advance 1m').code,1);
 assert.deepEqual(lab.status(),start);
 assert.equal(lab.run('cat cron.health').code,0);
 assert.equal(lab.run('crontab cron.health').code,0);
 assert.equal(lab.run('test -f /home/alex/health.log').code,1);
 assert.match(lab.run('lab-clock').out,/09:14 UTC/);
 const tick=lab.run('lab-clock advance 1m');
 assert.equal(tick.code,0);assert.equal(tick.solved,false);
 assert.equal(lab.run('test -f /home/alex/health.log').code,0);
 assert.match(lab.run('lab-cron journal').out,/09:15.*CMD/);
 assert.match(lab.status()[1],/runs 1 · log created/);
 assert.match(lab.run('crontab -l').out,/\*\/15/);
 assert.match(lab.run('journalctl -u cron -n 3 --no-pager').out,/CRON\[201\]/);
 const log=lab.run('cat /home/alex/health.log');
 assert.equal(log.out,'ready');
 assert.equal(log.solved,true);
 assert.equal(lab.run('lab-clock advance 1m').code,1);
 const fresh=LABS.scheduling(3);
 assert.equal(fresh.run('test -f /home/alex/health.log').code,1);
 // The existing ordered command sequence triggers the same single virtual tick.
 for(const command of fresh.commands) fresh.run(command);
 assert.match(fresh.status()[1],/runs 1 · log created/);
});

test('one-time queue inspection derives from the virtual submitted job and cancel', () => {
 const lab=LABS.scheduling(4), initial=lab.status();
 assert.equal(lab.run('atq -q a').out,'');
 assert.equal(lab.run('at -c 1').code,1);
 assert.equal(lab.run('atrm 99').code,127);
 assert.deepEqual(lab.status(),initial);
 assert.match(lab.run(lab.commands[0]).out,/job 1 at Thu Nov 26/);
 assert.match(lab.run('at -c 1').out,/\/home\/alex\/health.sh/);
 assert.match(lab.run('atq -q a').out,/14:30/);
 assert.match(lab.status()[1],/at pending 1/);
 lab.run(lab.commands[1]);lab.run(lab.commands[2]);
 assert.equal(lab.run('at -c 1').code,1);
 assert.equal(lab.run('atq -q a').out,'');
 assert.match(lab.status()[1],/at pending 0/);
 assert.equal(lab.run(lab.commands[3]).solved,true);
 assert.deepEqual(LABS.scheduling(4).status(),initial);
});

test('timer reports loaded, enabled, active, actual last and next activation from virtual clock', () => {
 const lab=LABS.scheduling(5), start=lab.status();
 const detail=lab.run('systemctl show backup.timer').out;
 assert.match(detail,/LoadState=loaded/);
 assert.match(detail,/UnitFileState=enabled/);
 assert.match(detail,/ActiveState=active/);
 assert.match(detail,/LastTriggerUSec=Tue 2026-11-24 23:00 UTC/);
 assert.match(detail,/NextElapseUSecRealtime=Wed 2026-11-25 23:00 UTC/);
 assert.equal(lab.run('lab-clock advance 9h').code,1);
 assert.deepEqual(lab.status(),start);
 for(const cmd of lab.commands) lab.run(cmd);
 const baseline=lab.run('journalctl -u backup.service -n 4 --no-pager').out;
 assert.match(baseline,/Nov 24 23:00 web01 backup: dry-run only/);
 assert.equal(lab.run('lab-clock advance 9h').solved,false);
 const later=lab.run('systemctl show backup.timer').out;
 assert.match(later,/LastTriggerUSec=Wed 2026-11-25 23:00 UTC/);
 assert.match(later,/NextElapseUSecRealtime=Thu 2026-11-26 23:00 UTC/);
 const journal=lab.run('journalctl -u backup.service -n 4 --no-pager').out;
 assert.match(journal,/Nov 25 23:00 web01 backup: dry-run only/);
 assert.equal(lab.run('test -f /home/alex/backup.tar').code,1);
 assert.doesNotMatch(journal,/archive verified/);
 assert.deepEqual(LABS.scheduling(5).status(),start);
});

test('recap identifies a previous dry run and does not misattribute it to the new table', () => {
 const lab=LABS.scheduling(6);
 const past=lab.run('lab-cron journal').out;
 assert.match(past,/Nov 24 23:00.*dry-run only/);
 assert.equal(lab.run('lab-cron table').code,1);
 for(const cmd of lab.commands) lab.run(cmd);
 assert.equal(lab.run('lab-cron journal').out,past);
 assert.match(lab.status()[1],/cron runs 1/);
 assert.equal(lab.run('lab-clock advance 9h').code,0);
 const later=lab.run('lab-cron journal').out;
 assert.match(later,/Nov 25 23:00.*dry-run only/);
 assert.doesNotMatch(later,/archive verified/);
 assert.equal(lab.run('test -f /home/alex/backup.tar').code,1);
});
