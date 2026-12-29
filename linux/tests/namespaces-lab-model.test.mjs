import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS } from '../src/parts/extended-isolation.js';

test('network namespace endpoints need placement, addresses and both links up',()=>{
  const lab=LABS.namespaces(5);
  assert.equal(lab.run('ip netns list').out,'');
  assert.notEqual(lab.run('sudo ip -n lab-a addr show dev veth-a').code,0);
  const probe='sudo ip netns exec lab-b ping -c 1 192.0.2.1';
  assert.notEqual(lab.run(probe).code,0);
  for(const cmd of lab.commands.slice(0,3))assert.equal(lab.run(cmd).code,0);
  assert.equal(lab.run('ip netns list').out,'lab-a\nlab-b');
  assert.notEqual(lab.run('sudo ip -n lab-a addr show dev veth-a').code,0);
  for(const cmd of lab.commands.slice(3,7))assert.equal(lab.run(cmd).code,0);
  assert.match(lab.run('sudo ip -n lab-a addr show dev veth-a').out,/DOWN.*\n.*192\.0\.2\.1\/30/);
  assert.match(lab.run(probe).out,/100% packet loss/);
  assert.equal(lab.run(lab.commands[7]).code,0);
  assert.match(lab.run(probe).out,/100% packet loss/);
  assert.equal(lab.run(lab.commands[8]).code,0);
  const evidence=lab.run(probe);
  assert.match(evidence.out,/0% packet loss/);
  assert.equal(evidence.solved,false);
  assert.equal(lab.status()[2],'9/10 checks');
  assert.equal(lab.run(lab.commands[9]).solved,true);
  const final=lab.status();
  assert.notEqual(lab.run('sudo ip netns add lab-a').code,0);
  assert.equal(lab.run(probe).solved,false);
  assert.deepEqual(lab.status(),final);
  assert.equal(LABS.namespaces(5).run('ip netns list').out,'');
});

test('private mount state is only visible inside and disappears after shell exit',()=>{
  const lab=LABS.namespaces(4);
  const probe='findmnt -no SOURCE /mnt/ns-lab';
  assert.equal(lab.run(probe).code,1);
  assert.equal(lab.run(lab.commands[0]).out,'shared');
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.equal(lab.run('findmnt -no PROPAGATION /').out,'private');
  assert.equal(lab.run(probe).code,1);
  assert.equal(lab.run(lab.commands[2]).code,0);
  assert.equal(lab.run(probe).out,'tmpfs');
  assert.match(lab.run(lab.commands[3]).out,/tmpfs/);
  assert.equal(lab.run(lab.commands[4]).solved,true);
  assert.equal(lab.run(probe).code,1);
  assert.equal(lab.run('findmnt -no PROPAGATION /').out,'shared');
  assert.notEqual(lab.run('mount -t tmpfs tmpfs /mnt/ns-lab').code,0);
});

test('UTS hostname and IPC queue view return to host state when child exits',()=>{
  const lab=LABS.namespaces(6);
  assert.match(lab.status().at(-1),/1 IPC queue/);
  assert.equal(lab.run('hostname').out,'host-demo');
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.match(lab.status().at(-1),/0 IPC queue/);
  assert.equal(lab.run(lab.commands[2]).code,0);
  assert.equal(lab.run('hostname').out,'ns-lab');
  assert.doesNotMatch(lab.run('ipcs -q').out,/0x00001234/);
  assert.equal(lab.run('exit').code,0);
  assert.match(lab.run('ipcs -q').out,/0x00001234/);
  assert.equal(lab.run('hostname').solved,true);
  assert.equal(lab.run('hostname').out,'host-demo');
  assert.notEqual(lab.run('hostname ns-lab').code,0);
});

test('PID and user namespace process lifecycle preserves outer privileges',()=>{
  const pid=LABS.namespaces(3);
  assert.match(pid.status().at(-1),/Host PID/);
  assert.equal(pid.run(pid.commands[0]).code,0);
  assert.match(pid.run('ps -o pid,ppid,comm').out,/    1     0 bash/);
  assert.equal(pid.run('exit').solved,true);
  assert.match(pid.run('ps -o pid,ppid,comm').out,/2817/);
  const user=LABS.namespaces(7);
  assert.equal(user.run('id -u').out,'1000');
  assert.equal(user.run(user.commands[1]).code,0);
  assert.equal(user.run('id -u').out,'0');
  assert.equal(user.run('cat /proc/self/uid_map').out,'         0       1000          1');
  assert.equal(user.run('exit').solved,true);
  assert.equal(user.run('id -u').out,'1000');
});

test('known target handles match across inspection lessons and nsenter is command-scoped',()=>{
  const target=LABS.namespaces(8);
  assert.equal(target.run('readlink /proc/420/ns/mnt').out,'mnt:[4026532400]');
  assert.equal(target.run('readlink /proc/420/ns/uts').out,'uts:[4026532411]');
  assert.equal(target.status()[2],'0/4 checks');
  for(const cmd of target.commands.slice(0,2))assert.equal(target.run(cmd).code,0);
  assert.equal(target.run(target.commands[2]).out,'ns-lab');
  assert.equal(target.run('hostname').out,'host-demo');
  assert.notEqual(target.run('sudo nsenter --target 1 --uts hostname').code,0);
  assert.equal(target.run('help').solved,false);
});
