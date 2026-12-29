import test from 'node:test';
import assert from 'node:assert/strict';
import {createTroubleshootingLab} from '../src/parts/troubleshooting-lab-model.js';
import {PARTS} from '../src/parts/extended-workflows.js';
const scenario=n=>{const step=PARTS.troubleshooting.steps[n-1];return createTroubleshootingLab(n,step.goal,step.parts.map(p=>p.term[0].slice(2)));};
const request='curl -I http://127.0.0.1/';
const status='systemctl status nginx.service --no-pager';
const logs='journalctl -u nginx.service -n 10 --no-pager';
const syntax='sudo nginx -t';
const inspect='cat /etc/nginx/nginx.conf';
const copy='sudo cp nginx.conf.reviewed /etc/nginx/nginx.conf';
const restart='sudo systemctl restart nginx.service';
const start='sudo systemctl start nginx.service';
const active='systemctl is-active nginx.service';
for(let n=1;n<=7;n++)test('snapshot '+n+' reproduces every authored guided response and resets',()=>{
 const lab=scenario(n),lesson=PARTS.troubleshooting.steps[n-1];
 for(let i=0;i<lab.commands.length;i++){const result=lab.run(lab.commands[i]);assert.equal(result.out.trim(),lesson.parts[i].term.slice(1).join('\n').trim());assert.equal(result.solved,i===lab.commands.length-1);}
 assert.equal(lab.status()[2],'Verified');assert.equal(scenario(n).status()[1],'Completed 0/'+lab.commands.length);
});
test('exploratory measurements give live evidence without advancing the ordered checkpoints',()=>{
 const cpu=scenario(2),initial=cpu.status();assert.equal(cpu.run('nproc').out,'4');assert.deepEqual(cpu.status(),initial);assert.match(cpu.run('vmstat 1 3').out,/91 5 3 1 0$/);assert.deepEqual(cpu.status(),initial);
 const disk=scenario(4),before=disk.status();assert.match(disk.run('df -i /srv').out,/65536 65536 +0 +100%/);assert.deepEqual(disk.status(),before);assert.match(disk.run('df -h /srv').out,/3.8G +62%/);assert.equal(disk.status()[1],'Completed 1/3');
 const net=scenario(5);assert.equal(net.run('getent ahosts app.example.invalid').code,2);assert.equal(net.status()[1],'Completed 0/3');assert.match(net.run('ip route').out,/192.0.2.0\/24 dev eth0/);assert.equal(net.status()[1],'Completed 0/3');
});
test('broken service preserves revisions and refuses all unapproved mutations, before and after recovery',()=>{
 const lab=scenario(6),original=lab.run(inspect).out,reviewed=lab.run('cat nginx.conf.reviewed').out;
 assert.notEqual(original,reviewed);assert.equal(original.trimEnd().split('\n').length,8);assert.equal(lab.status()[1],'Completed 0/9');
 const initial=lab.status();for(const cmd of [copy,restart,start,'sudo systemctl restart ssh.service','sudo rm /etc/nginx/nginx.conf','curl -I http://example.invalid/'])assert.notEqual(lab.run(cmd).code,0);
 assert.deepEqual(lab.status(),initial);assert.equal(lab.run(inspect).out,original);
 assert.equal(lab.run(request).code,7);assert.equal(lab.run(status).code,3);assert.match(lab.run(logs).out,/nginx.conf:8/);assert.equal(lab.run(syntax).code,1);
 assert.equal(lab.run(restart).code,1);assert.equal(lab.run(copy).code,0);assert.equal(lab.run(inspect).out,reviewed);assert.equal(lab.run('cat nginx.conf.broken').out,original);assert.equal(lab.run(restart).code,1);
 assert.equal(lab.run('nginx -t').code,0);assert.equal(lab.run(restart).code,1,'a non-checkpoint exploratory check cannot authorize restart');assert.equal(lab.run(syntax).code,0);assert.equal(lab.run(request).code,7);assert.equal(lab.run(restart).code,0);
 assert.match(lab.run('ss -ltn').out,/0.0.0.0:80/);assert.match(lab.run(logs).out,/unexpected[\s\S]+Started nginx/);assert.equal(lab.run(request).solved,false,'HTTP evidence before is-active does not complete plan');assert.equal(lab.run(active).out,'active');assert.equal(lab.run(request).solved,true);
 assert.equal(lab.run('systemctl is-active ssh.service').out,'active');assert.equal(lab.run(copy).code,1);assert.equal(lab.run(restart).code,1);assert.equal(lab.run(request).solved,false);assert.equal(lab.run('help').solved,false);assert.equal(lab.run('unsupported').solved,false);assert.equal(lab.status()[2],'Verified');assert.equal(lab.run(inspect).out,reviewed);assert.equal(scenario(6).run(inspect).out,original);
});
test('inactive recap is independent: valid configuration is not rewritten and status is not a failed unit',()=>{
 const lab=scenario(7),original=lab.run(inspect).out;assert.equal(lab.run(syntax).code,0);assert.equal(lab.run(start).code,1);assert.equal(lab.run(copy).code,1);assert.equal(lab.run(restart).code,1);assert.equal(lab.run(request).code,7);assert.match(lab.run('systemctl --failed --no-pager').out,/0 loaded units/);assert.match(lab.run(status).out,/inactive/);assert.equal(lab.run(syntax).code,0);assert.equal(lab.run(start).code,0);assert.equal(lab.run(active).out,'active');assert.equal(lab.run(request).solved,true);assert.equal(lab.run(inspect).out,original);assert.equal(scenario(7).run(request).code,7);
});
