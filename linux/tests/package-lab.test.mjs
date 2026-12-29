import test from 'node:test';
import assert from 'node:assert/strict';
import {packageLab} from '../src/parts/package-lab.js';
const routes=['0123','0123','01234','012345','012345','01234567','01234','01234567','01234','01234567'];
routes.forEach((route,i)=>test('Package lab '+(i+1)+' solves and resets',()=>{
 const lab=packageLab(i+1);
 const initial=lab.status();
 const rows=lab.packageRows?.();
 let result;
 for(const index of route)result=lab.run(lab.commands[Number(index)]);
 assert.equal(result.solved,true,JSON.stringify(result));
 assert.deepEqual(packageLab(i+1).status(),initial);
 assert.deepEqual(packageLab(i+1).packageRows?.(),rows);
}));
test('install cannot pass without reviewing the dependency plan',()=>{
 const lab=packageLab(4);
 for(const i of [0,2,3,4,5])assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('patch window rejects broad upgrades outside the approved package',()=>{
 const lab=packageLab(8);
 for(const i of [0,1,2,3])lab.run(lab.commands[i]);
 lab.run('sudo apt upgrade -y');
 lab.run('sudo nginx -t');
 assert.equal(lab.run('curl -I http://localhost/bulletin.pdf').solved,false);
});

test('upgrade requires reviewed pending list and dry run before application',()=>{
 const lab=packageLab(3);
 lab.run(lab.commands[0]);
 assert.equal(lab.run(lab.commands[3]).code,2);
 assert.match(lab.run(lab.commands[1]).out,/curl.*upgradable/);
 assert.match(lab.run(lab.commands[2]).out,/Inst curl/);
 assert.equal(lab.run(lab.commands[3]).solved,false);
 assert.equal(lab.run(lab.commands[4]).solved,true);
});
test('retirement cannot pass after unapproved configuration purge',()=>{
 const lab=packageLab(10);
 for(const i of [0,1,2,3,4])lab.run(lab.commands[i]);
 lab.run('sudo apt purge -y nginx-common');
 for(const i of [5,6,7])assert.equal(lab.run(lab.commands[i]).solved,false);
});
test('postpatch syntax and exact PDF must both pass',()=>{
 const lab=packageLab(8);
 for(const i of [0,1,2,3,4])lab.run(lab.commands[i]);
 lab.run("sudo bash -c 'echo bad > /etc/nginx/nginx.conf'");
 lab.run(lab.commands[5]);
 assert.notEqual(lab.run(lab.commands[6]).code,0);
 assert.equal(lab.run(lab.commands[7]).solved,false);
});
test('the hold exercise uses a genuinely newer candidate',()=>{
 const lab=packageLab(5);
 lab.run(lab.commands[0]); lab.run(lab.commands[1]);
 const result=lab.run(lab.commands[2]);
 assert.match(result.out,/Installed: 1.24.0-2ubuntu6/);
 assert.match(result.out,/Candidate: 1.24.0-2ubuntu7/);
});
test('the DNF proposal aborts before installing the candidate',()=>{
 const lab=packageLab(7);
 lab.run(lab.commands[0]);
 const result=lab.run(lab.commands[1]);
 assert.equal(result.code,1);
 assert.match(result.out,/Operation aborted/);
 assert.equal(lab.packageRows()[0].state,'Absent');
});
test('reinstalling virtual project dependencies invalidates former checks',()=>{
 const lab=packageLab(9);
 for(const cmd of lab.commands)lab.run(cmd);
 assert.equal(lab.run('npm ci').solved,false);
 lab.run('npm run build');
 assert.equal(lab.run('.venv/bin/python -m pip install -r requirements.txt').solved,false);
});
