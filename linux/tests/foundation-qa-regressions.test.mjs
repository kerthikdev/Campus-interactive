import test from 'node:test';
import assert from 'node:assert/strict';
import {createShell} from '../src/shell/engine.js';
import {userLab} from '../src/parts/user-lab.js';
import {groupLab} from '../src/parts/group-lab.js';

const virtual = ()=>createShell({fixtures:{
 user:'ravi',
 accounts:{ravi:{uid:1002,group:'ravi',groups:[],home:'/home/ravi',shell:'/bin/bash'}},
 files:{
  '/private':[null,'root','rwx------','root'],
  '/private/secret':['SECRET-MARKER','root','rw-------','root'],
  '/private/empty':[null,'root','rwxrwxrwx','root'],
  '/public':[null,'root','rwxrwxrwx','root'],
  '/public/protected':['OWNER','root','r--r-----','root'],
  '/public/subtree':[null,'ravi','rwxr-xr-x','ravi'],
  '/public/subtree/locked':[null,'root','rwx------','root'],
  '/public/subtree/locked/data':['PRIVATE','root','rw-------','root'],
 }
}});

test('unauthorized traversal, copying, renaming and removing are denied',()=>{
 const s=virtual();
 for(const c of ['ls /private','cat /private/secret','cp /private/secret /tmp/copy','mv /private/secret /tmp/moved','rmdir /private/empty','rm -r /public/subtree','stat /private/secret']) {
  assert.notEqual(s.run(c).code,0,c);
 }
 assert.equal(s.inspect('/tmp/copy'),null);
 assert.equal(s.inspect('/tmp/moved'),null);
 assert.equal(s.inspect('/private/secret').content,'SECRET-MARKER');
 assert.ok(s.inspect('/private/empty'));
 assert.ok(s.inspect('/public/subtree/locked/data'));
 s.run('echo changed > /tmp/own');
 assert.notEqual(s.run('cp /tmp/own /public/protected').code,0);
 assert.equal(s.inspect('/public/protected').content,'OWNER');
});

test('file operations distinguish source permissions, trailing slash, timestamps and brace expansion',()=>{
 const s=createShell({fixtures:{files:{'/home/alex/example':['sample','alex'],'/tmp/empty-dir':[null,'alex']}}});
 assert.notEqual(s.run('mv example missing/').code,0);
 assert.equal(s.inspect('example').content,'sample');
 assert.equal(s.run('cp -r /tmp/empty-dir /tmp/new-dir/').code,0);
 assert.equal(s.inspect('/tmp/new-dir').type,'dir');
 assert.equal(s.run('mkdir -p project/{src,docs}').code,0);
 assert.equal(s.inspect('project/src').type,'dir');
 assert.equal(s.inspect('project/docs').type,'dir');
 assert.equal(s.run("mkdir 'literal-{a,b}'").code,0);
 assert.equal(s.inspect('literal-{a,b}').type,'dir');
 assert.equal(s.run('touch -c missing').code,0);
 assert.equal(s.inspect('missing'),null);
 assert.equal(s.run('touch -t 202611132000 example').code,0);
 assert.equal(s.inspect('example').mtime,Date.UTC(2026,10,13,20,0));
 assert.equal(s.run('stat -c %y example').out,'2026-11-13 20:00:00.000000000 +0000');
 assert.equal(s.run('cat -n example').out.trim(),'1\tsample');
});

test('find deletion operates only on filtered files and reports inaccessible paths',()=>{
 const s=createShell({fixtures:{files:{'/home/alex/project':[null,'alex'],'/home/alex/project/a.tmp':'a','/home/alex/project/b.txt':'b','/home/alex/project/folder.tmp':null}}});
 const before=s.run('find project -type f -name "*.tmp"').out;
 assert.equal(before,'project/a.tmp');
 assert.equal(s.run('find project -type f -name "*.tmp" -delete').code,0);
 assert.equal(s.inspect('project/a.tmp'),null);
 assert.equal(s.inspect('project/b.txt').content,'b');
 assert.equal(s.inspect('project/folder.tmp').type,'dir');
 assert.notEqual(virtual().run('find /private/secret -delete').code,0);
});

test('core command output and exit statuses follow the trained semantics',()=>{
 const s=createShell({fixtures:{files:{'/home/alex/nums':'2\n10\n1\n','/home/alex/errors':'info\n','/home/alex/noeol':'Ë','/home/alex/fields':'a b c d\n'}}});
 assert.equal(s.run('sort -n nums').out,'1\n2\n10');
 assert.equal(s.run('sort -nr nums').out,'10\n2\n1');
 assert.deepEqual({code:s.run('grep -c ERROR errors').code,out:s.run('grep -c ERROR errors').out},{code:1,out:'0'});
 assert.equal(s.run('echo $?').out,'1');
 assert.equal(s.run('wc -l noeol').out,'0');
 assert.equal(s.run('wc -c noeol').out,'2');
 assert.equal(s.run('cut -d " " -f3- fields').out,'c d');
 assert.equal(s.run('history 2').out.split('\n').length,2);
 s.run('whoami');
 assert.equal(s.run('sudo !!').out,'root');
});

test('named sudo inspection, simulated shadow access and account expiry match user policy',()=>{
 const lab=userLab(5);
 assert.match(lab.run('sudo -l -U ravi').out,/User ravi.*[\s\S]*systemctl restart nginx/);
 assert.doesNotMatch(lab.run('sudo -l -U ravi').out,/\(ALL : ALL\) ALL/);
 assert.equal(lab.run('getent shadow ravi').code,2);
 assert.match(lab.run('sudo getent shadow ravi').out,/^ravi:\$simulated\$/);
 assert.equal(lab.run('sudo usermod -L -e 1 ravi').code,0);
 assert.notEqual(lab.run('su - ravi').code,0);
 assert.equal(lab.run('whoami').out,'asha');
 const age=userLab(8);
 age.run('sudo chage -M 90 -W 7 ravi');
 assert.match(age.run('sudo chage -l ravi').out,/Number of days of warning before password expires\s*:\s*7/);
});

test('renumbering and deletion retain original numeric filesystem identity',()=>{
 let s=createShell({fixtures:{groups:{release:1500},accounts:{ravi:{uid:1002,group:'ravi',groups:['release'],home:'/home/ravi',shell:'/bin/bash'}},files:{'/srv/plan':['plan','ravi','rw-r-----','release']}}});
 assert.equal(s.run('stat -c %g /srv/plan').out,'1500');
 assert.equal(s.run('id -nG ravi').out,'ravi release');
 assert.equal(s.run('id -Gn ravi').out,'ravi release');
 assert.equal(s.run('sudo groupmod -g 1700 release').code,0);
 assert.equal(s.run('stat -c %g /srv/plan').out,'1500');
 assert.equal(s.run('find /srv -gid 1500').out,'/srv/plan');
 assert.equal(s.run('find /srv -gid 1700').out,'');
 assert.equal(s.run('sudo userdel ravi').code,0);
 assert.equal(s.run('stat -c %u /srv/plan').out,'1002');
 assert.equal(s.run('find /srv -nouser').out,'/srv/plan');
 assert.equal(s.run('sudo useradd -u 1003 -m ravi').code,0);
 assert.notEqual(s.run('sudo -u ravi cat /srv/plan').code,0);
});

test('account lab does not pass while in the wrong identity or with unrelated login shell',()=>{
 const lab=userLab(4);
 lab.run('sudo -u ravi whoami');lab.run('su - ravi');
 assert.equal(lab.run('whoami').out,'ravi');
 assert.equal(lab.run('whoami').solved,false);
 const onboarding=userLab(11);
 onboarding.run(onboarding.commands[0]);onboarding.run(onboarding.commands[1]);
 onboarding.run('sudo usermod -s /usr/sbin/nologin ravi');
 assert.equal(onboarding.run(onboarding.commands[2]).solved,false);
});

test('group lab does not pass with public file access or stale privacy evidence',()=>{
 let l=groupLab(6);
 l.run('sudo chgrp release /srv/plan');l.run('sudo groupmod -n launch release');
 l.run('sudo chmod 644 /srv/plan');l.run('sudo gpasswd -d ravi launch');
 assert.equal(l.run('sudo -u ravi cat /srv/plan').solved,false);
 l=groupLab(9);
 l.run('sudo cat /srv/launch/plan');l.run('sudo -u ravi cat /srv/launch/plan');
 l.run('sudo gpasswd -a ravi archive');
 assert.equal(l.run('id -Gn asha').solved,false);
});
