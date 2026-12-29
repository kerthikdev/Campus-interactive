import assert from 'node:assert/strict';
import test from 'node:test';
import { PARTS } from '../src/parts/extended-isolation.js';
import { containerLab } from '../src/parts/containers-lab-model.js';

// Reuse the authored transcripts as assertions against the isolated model.
// The production dispatcher passes the original cards, including badges.
function make(n){
  const step=PARTS.containers.steps[n-1];
  const cards=step.parts.map(part=>{
    const commands=[];
    for(const line of part.term){
      if(line.startsWith('$ '))commands.push({command:line.slice(2),out:'',code:0,badge:'Checked'});
      else if(commands.length)commands.at(-1).out+=(commands.at(-1).out?'\n':'')+line;
    }
    return {commands};
  });
  return containerLab(n,{goal:step.title,cards});
}

test('all seven guided container labs produce authored outputs and reset',()=>{
  for(let n=1;n<=7;n++){
    const lab=make(n), initial=lab.status();
    const results=lab.commands.map(cmd=>lab.run(cmd));
    assert.equal(results.at(-1).solved,true,'step '+n+': '+JSON.stringify(results));
    assert.ok(results.slice(0,-1).every(result=>!result.solved));
    assert.deepEqual(make(n).status(),initial);
  }
});

test('created, running, stopped and removed containers are distinct from image cache',()=>{
  const lab=make(2),probe='docker inspect --format "{{.State.Status}}" lesson-demo';
  assert.notEqual(lab.run(probe).code,0);
  assert.equal(lab.run(lab.commands[0]).code,0);
  assert.equal(lab.run(probe).out,'created');
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.equal(lab.run(probe).out,'running');
  assert.match(lab.run(lab.commands[2]).out,/Up/);
  assert.equal(lab.run(lab.commands[3]).code,0);
  assert.equal(lab.run(probe).out,'exited');
  const stopped=lab.status();
  assert.notEqual(lab.run('docker start lesson-demo').code,0);
  assert.deepEqual(lab.status(),stopped);
  assert.equal(lab.run(lab.commands[4]).code,0);
  assert.notEqual(lab.run(probe).code,0);
  assert.equal(lab.run(lab.commands[5]).solved,true);
  assert.match(lab.run('docker image ls nginx').out,/nginx/);
  assert.equal(lab.run('help').solved,false);
});

test('build adds a tagged image from prepared context, disposable run retains it',()=>{
  const lab=make(3);
  const list='docker image ls --format "{{.Repository}}:{{.Tag}}"';
  assert.doesNotMatch(lab.run(list).out,/lesson-web/);
  assert.match(lab.run('cat hello.sh').out,/Hello from the lab/);
  assert.equal(lab.run(lab.commands[0]).code,0);
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.match(lab.run(list).out,/lesson-web:1/);
  assert.equal(lab.run(lab.commands[2]).out,'Hello from the lab');
  assert.equal(lab.run('docker ps -a --format "{{.Names}}"').out,'');
  assert.equal(lab.run(lab.commands[3]).solved,true);
  assert.match(lab.run(list).out,/lesson-web:1/);
  assert.notEqual(lab.run('docker build -t lesson-web:1 .').code,0);
});

test('loopback mapping works only while running and independent volume retains content',()=>{
  const lab=make(4),probe='curl -I http://127.0.0.1:8080';
  const data='docker run --rm -v lesson-data:/data alpine:3.20 ls -a /data';
  assert.equal(lab.run(probe).code,7);
  assert.notEqual(lab.run(data).code,0);
  assert.equal(lab.run(lab.commands[0]).code,0);
  assert.equal(lab.run(data).out,'.\n..');
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.match(lab.run('docker port lesson-web').out,/127\.0\.0\.1:8080/);
  assert.match(lab.run(probe).out,/200 OK/);
  assert.equal(lab.run(lab.commands[2]).code,0);
  assert.equal(lab.run(lab.commands[3]).code,0);
  assert.match(lab.run(data).out,/demo/);
  assert.equal(lab.run(lab.commands[4]).code,0);
  assert.equal(lab.run(probe).code,7);
  assert.equal(lab.run(lab.commands[5]).code,0);
  assert.match(lab.run(data).out,/demo/);
  assert.equal(lab.run(lab.commands[6]).code,0);
  assert.equal(lab.run(lab.commands[7]).solved,true);
  assert.notEqual(lab.run('docker volume rm lesson-data').code,0);
  assert.match(lab.run(data).out,/demo/);
});

test('Compose project network and readiness derive from virtual service state',()=>{
  const lab=make(5),list='docker network ls --format "{{.Name}}"';
  assert.equal(lab.run(list).out,'bridge');
  assert.match(lab.run('cat compose.yaml').out,/condition: service_healthy/);
  assert.equal(lab.status()[2],'0/4 checks');
  lab.run(lab.commands[0]);
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.match(lab.run(list).out,/lesson_default/);
  assert.match(lab.run(lab.commands[2]).out,/app Up 10 seconds \(healthy\)/);
  assert.equal(lab.run(lab.commands[3]).solved,true);
  assert.equal(lab.run(list).out,'bridge');
  assert.equal(lab.run('docker compose ps --format "{{.Service}} {{.Status}}"').out,'');
  assert.notEqual(lab.run('docker compose down').code,0);
});

test('rootless Podman uses its local cache, not the Docker container inventory',()=>{
  const lab=make(6);
  assert.equal(lab.run('podman info --format "{{.Host.Security.Rootless}}"').out,'true');
  assert.equal(lab.run('podman image ls --format "{{.Repository}}:{{.Tag}}"').out,'docker.io/library/nginx:1.27');
  assert.equal(lab.run(lab.commands[1]).code,0);
  assert.equal(lab.run(lab.commands[2]).code,0);
  assert.equal(lab.run('docker ps -a --format "{{.Names}}"').out,'');
  assert.match(lab.run('podman port demo').out,/127\.0\.0\.1:8080/);
  assert.equal(lab.run(lab.commands[3]).code,0);
  assert.equal(lab.run(lab.commands[4]).code,0);
  assert.equal(lab.run(lab.commands[5]).solved,true);
  assert.notEqual(lab.run('podman inspect --format "{{.State.Status}}" demo').code,0);
  assert.notEqual(lab.run('podman pull nginx').code,0);
  assert.equal(lab.run('podman ps -a --format "{{.Names}}"').solved,false);
});
