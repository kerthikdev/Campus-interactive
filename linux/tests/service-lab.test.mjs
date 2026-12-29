import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceLab} from '../src/parts/service-lab.js';

const routes=['0123','012342','01342','0112131415','01232','012134','0123456','012','01234','01234567','01234567'];
// Commands are a guided checklist, not a shell script: re-run inspection after each change.
for(let n=1;n<=routes.length;n++) test('Service lab '+n+' solves and resets',()=>{
 const lab=serviceLab(n);
 const initial=lab.serviceRows();
 const sequence=Array.from(routes[n-1],x=>lab.commands[Number(x)]);
 let last;
 for(const command of sequence) last=lab.run(command);
 assert.equal(last?.solved,true,JSON.stringify({sequence,last}));
 assert.deepEqual(serviceLab(n).serviceRows(),initial);
});
test('an unapproved service interruption does not solve the incident',()=>{
 const lab=serviceLab(11);
 assert.equal(lab.run('sudo systemctl stop ssh.service').solved,false);
 assert.equal(lab.run('sudo systemctl start nginx.service').code,1);
 assert.equal(lab.serviceRows().find(row=>row.name==='preview.service').state,'Running');
 for(const cmd of lab.commands) assert.equal(lab.run(cmd).solved,false);
});
test('a failed syntax check cannot recover nginx before repair',()=>{
 const lab=serviceLab(6);
 assert.match(lab.run('sudo nginx -t').err,/unknown directive/);
 assert.notEqual(lab.run('sudo systemctl start nginx.service').code,0);
 assert.equal(lab.run('curl -I http://localhost/bulletin.pdf').solved,false);
});

test('a port conflict lab cannot pass with preview enabled at boot',()=>{
 const lab=serviceLab(11);
 lab.run('sudo systemctl enable preview.service');
 for (const command of lab.commands) assert.equal(lab.run(command).solved,false);
});
test('repair then start before syntax validation cannot pass',()=>{
 const lab=serviceLab(6);
 for(const i of [0,1,2,3,1,4]) assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('the exact document URL reports PDF MIME and a missing path reports 404',()=>{
 const lab=serviceLab(1);
 assert.match(lab.run('curl -I http://localhost/missing.pdf').out,/404 Not Found/);
 assert.match(lab.run('curl -I http://localhost/bulletin.pdf').out,/application\/pdf/);
});
test('publishing unit has a nonroot service identity and readiness evidence',()=>{
 const lab=serviceLab(7);
 assert.match(lab.run(lab.commands[0]).out,/User=bulletin/);
 for(const i of [1,2,3,4,5]) assert.equal(lab.run(lab.commands[i]).solved,false);
 const result=lab.run(lab.commands[6]);
 assert.match(result.out,/queue opened/);
 assert.match(result.out,/worker ready/);
 assert.equal(result.solved,true);
});
