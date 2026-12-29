import test from 'node:test';
import assert from 'node:assert/strict';
import { LABS, PARTS } from '../src/parts/extended-isolation.js';
const go=(lab,n=Infinity)=>lab.commands.slice(0,n).map(cmd=>lab.run(cmd));
const stat=(lab,host)=>lab.run("ansible -i inventory.ini "+host+" -m ansible.builtin.stat -a 'path=/tmp/lesson-demo'").out;
const check=(lab,limit='')=>lab.run('ansible-playbook -i inventory.ini site.yml --check'+(limit?' --limit '+limit:'')).out;
for(let n=1;n<=6;n++)test('automation '+n+' exact guided transcript and independent reset',()=>{
 const lab=LABS.automation(n),fresh=lab.status();
 const guided=PARTS.automation.steps[n-1].parts.flatMap(p=>p.term).join('\n').split(/^\$ /m).filter(Boolean).map(s=>s.trimEnd());
 const results=go(lab);
 assert.equal(results.at(-1).solved,true);
 for(let i=0;i<results.length;i++){assert.equal(results[i].code,0);assert.equal(guided[i],[lab.commands[i],results[i].out].filter(Boolean).join('\n'));}
 assert.deepEqual(LABS.automation(n).status(),fresh);
});
test('scope, check mode and stats derive from two independent host resources',()=>{
 const lab=LABS.automation(5),initial=lab.status();
 assert.match(lab.run('ansible -i inventory.ini web-a --list-hosts').out,/hosts \(1\):\n    web-a$/);
 assert.match(lab.run('ansible -i inventory.ini web-a -m ansible.builtin.ping').out,/web-a .*pong/);
 assert.match(stat(lab,'web-a'),/"exists":false/);
 assert.match(stat(lab,'web-b'),/"exists":false/);
 assert.match(check(lab,'web-a'),/web-a : ok=2 changed=1/);
 assert.doesNotMatch(check(lab,'web-a'),/web-b/);
 assert.match(stat(lab,'web-a'),/"exists":false/);
 assert.deepEqual(lab.status(),initial);
 assert.notEqual(lab.run(lab.commands.at(-1)).code,0);
 assert.notEqual(lab.run('ansible-playbook -i inventory.ini site.yml --limit web-a').code,0);
 assert.deepEqual(lab.status(),initial);
 go(lab,2);const first=lab.run(lab.commands[2]);
 assert.match(first.out,/web-a : ok=2 changed=1/);assert.match(first.out,/web-b : ok=2 changed=1/);
 for(const host of ['web-a','web-b'])assert.match(stat(lab,host),/"exists":true,"isdir":true/);
 assert.match(check(lab),/web-a : ok=2 changed=0/);
 assert.equal(lab.run(lab.commands[3]).solved,true);
 assert.notEqual(lab.run(lab.commands[3]).code,0);
 assert.match(stat(LABS.automation(5),'web-a'),/"exists":false/);
});
test('script check does not execute script; only the planned action may run',()=>{
 const lab=LABS.automation(2),fresh=lab.status();
 assert.match(lab.run('cat maintenance.sh').out,/mkdir -- "\$target"/);
 assert.notEqual(lab.run('bash ./maintenance.sh').code,0);
 assert.deepEqual(lab.status(),fresh);
 assert.equal(lab.run('bash -n ./maintenance.sh').code,0);
 assert.equal(lab.run('bash ./maintenance.sh').out,'directory already present; no change needed');
 assert.notEqual(lab.run('bash ./maintenance.sh').code,0);
 for(const cmd of lab.commands.slice(2))assert.equal(lab.run(cmd).code,0);
});
test('handler preview deduplicates notifications and never executes a reload',()=>{
 const lab=LABS.automation(6),fresh=lab.status(),check='ansible-playbook -i inventory.ini handlers.yml --check';
 assert.match(lab.run('cat handlers.yml').out,/notify: Reload lesson[\s\S]+notify: Reload lesson/);
 const preview=lab.run(check).out;
 // gathering facts + two file writes + a single projected handler
 assert.match(preview,/web-a : ok=4 changed=3 unreachable=0 failed=0/);
 assert.match(preview,/web-b : ok=4 changed=3 unreachable=0 failed=0/);
 assert.equal(lab.run(check).out,preview);
 assert.notEqual(lab.run('ansible-playbook -i inventory.ini handlers.yml').code,0);
 assert.equal(lab.run(check).out,preview);
 assert.deepEqual(lab.status(),fresh);
});
test('unsupported audience, shell, and file mutations are rejected without progress',()=>{
 const lab=LABS.automation(4),fresh=lab.status();
 for(const cmd of [
 'ansible -i inventory.ini outside -m ansible.builtin.ping',
 'ansible -i inventory.ini all -m ansible.builtin.shell -a "touch /tmp/host"',
 'ansible -i inventory.ini web -m ansible.builtin.file -a "path=/ state=absent"',
 'ansible-playbook -i /tmp/real-inventory site.yml',
 'ansible -i inventory.ini web --list-hosts; touch /tmp/host',
 'bash -c "rm -rf /tmp/lesson-demo"',
 ])assert.notEqual(lab.run(cmd).code,0,cmd);
 assert.deepEqual(lab.status(),fresh);
});
