// Lesson-scoped in-memory container data. No daemon, images, registry,
// network connection, host files or CLI processes are used.
const ok=(out='')=>({code:0,out});
const fail=(err,code=1)=>({code,err});
const unknown=()=>fail('Unsupported command in this virtual container exercise.',127);
const imageHeader='REPOSITORY   TAG       IMAGE ID       SIZE';
const volumeHeader='DRIVER    VOLUME NAME';
const dockerfile='FROM alpine:3.20\nCOPY hello.sh /usr/local/bin/hello\nCMD ["sh", "/usr/local/bin/hello"]';
const helloScript="printf '%s\\n' 'Hello from the lab'";
const composeConfig='services:\n  web:\n    image: nginx:1.27\n    depends_on:\n      app:\n        condition: service_healthy\n  app:\n    image: alpine:3.20\n    command: ["sh", "-c", "touch /tmp/ready; sleep 86400"]\n    healthcheck:\n      test: ["CMD", "test", "-f", "/tmp/ready"]';
const baseImages=[
  ['nginx:1.27',{repo:'nginx',tag:'1.27',id:'f7a1e272c003',size:'192MB'}],
  ['alpine:3.20',{repo:'alpine',tag:'3.20',id:'05455a08881e',size:'7.8MB'}],
];
const lineJoin=rows=>rows.join('\n');

function runtimeModel(stepNo){
  const images=new Map(baseImages.map(([ref,img])=>[ref,{...img}]));
  const podImages=new Map([['docker.io/library/nginx:1.27',{...images.get('nginx:1.27')}]]);
  const containers=new Map(), pods=new Map(), volumes=new Map();
  const networks=new Set(['bridge']);
  const project={
    web:{image:'nginx:1.27',dependsOn:'app'},
    app:{image:'alpine:3.20',readyFile:'/tmp/ready',healthFile:'/tmp/ready'},
  };
  let imageVariable=null, lastAction='Prepared local cache';
  if(stepNo===7){
    containers.set('lesson-web',{image:'nginx:1.27',state:'exited',exitCode:0,port:'127.0.0.1:8080:80'});
    volumes.set('lesson-data',new Set(['demo']));
    networks.add('lesson_default');
  }
  const stateText=c=>c.state==='running'?'Up '+c.age+' seconds'+(c.healthy?' (healthy)':''):c.state==='created'?'Created':'Exited ('+c.exitCode+')';
  const listContainers=(collection,all,showState)=>lineJoin([...collection.entries()]
    .filter(([,container])=>all||container.state==='running')
    .map(([name,container])=>name+(showState?' '+stateText(container):'')));
  const imageRows=(repo)=>[...images.values()].filter(img=>img.repo===repo).map(img=>
    img.repo.padEnd(13)+img.tag.padEnd(10)+img.id.padEnd(15)+img.size);
  const imageList=(repo)=>ok(lineJoin([imageHeader,...imageRows(repo)]));
  const hasImage=(ref,engine='docker')=>(engine==='docker'?images:podImages).has(ref);
  const create=(map,name,image,id,extra={})=>{
    if(map.has(name))return fail('Virtual container name already exists.');
    map.set(name,{image,id,state:'created',exitCode:0,age:4,...extra});
    return ok(id);
  };
  const lifecycle=(map,operation,name)=>{
    const c=map.get(name);
    if(!c)return fail('Virtual container not found: '+name);
    if(operation==='start'){
      if(c.state!=='created'&&c.state!=='exited')return fail('Container already running.');
      c.state='running';
    }else if(operation==='stop'){
      if(c.state!=='running')return fail('Container is not running.');
      c.state='exited';c.exitCode=0;
    }else{
      if(c.state==='running')return fail('Stop the virtual container before removing it.');
      map.delete(name);
    }
    lastAction=name+' '+operation;
    return ok(name);
  };
  function run(cmd,mutate){
    let m;
    if(cmd==='help')return ok('Inspect virtual images, containers, volumes, published ports and project services.');
    if((m=/^docker image ls (alpine|nginx|lesson-web)$/.exec(cmd)))return imageList(m[1]);
    if(cmd==='docker image ls --format "{{.Repository}}:{{.Tag}}"')return ok(lineJoin([...images.keys()]));
    if(cmd==='podman image ls --format "{{.Repository}}:{{.Tag}}"')return ok(lineJoin([...podImages.keys()]));
    if((m=/^(docker|podman) (?:container )?inspect --format "\{\{\.State\.Status\}\}" (lesson-demo|lesson-web|demo|lesson-app-1|lesson-web-1)$/.exec(cmd))){
      const c=(m[1]==='docker'?containers:pods).get(m[2]);
      return c?ok(c.state):fail('Virtual container not found: '+m[2]);
    }
    if((m=/^(docker|podman) ps( -a)? --format "\{\{\.Names\}\}( \{\{\.Status\}\})?"$/.exec(cmd)))
      return ok(listContainers(m[1]==='docker'?containers:pods,!!m[2],!!m[3]));
    if(cmd==='cat Dockerfile')return stepNo===3?ok(dockerfile):fail('Virtual build file not present in this lesson.');
    if(cmd==='cat hello.sh')return stepNo===3?ok(helloScript):fail('Virtual build file not present in this lesson.');
    if(cmd==='cat compose.yaml'||cmd==='docker compose config')
      return stepNo===5?ok(composeConfig):fail('Virtual Compose file not present in this lesson.');
    if(cmd==='docker volume ls --filter name=lesson-data')
      return ok(lineJoin([volumeHeader,...(volumes.has('lesson-data')?['local     lesson-data']:[])]));
    if(cmd==='docker volume ls --format "{{.Name}}"')return ok(lineJoin([...volumes.keys()]));
    if(cmd==='docker volume inspect --format "{{.Name}}" lesson-data')
      return volumes.has('lesson-data')?ok('lesson-data'):fail('Virtual volume not found.');
    if(cmd==='docker network ls --format "{{.Name}}"')return ok(lineJoin([...networks]));
    if((m=/^(docker|podman) port (lesson-web|demo)$/.exec(cmd))){
      const c=(m[1]==='docker'?containers:pods).get(m[2]);
      return c?.port&&c.state==='running'?ok('80/tcp -> 127.0.0.1:8080'):fail('No active published port.');
    }
    if(/^curl -I http:\/\/127\.0\.0\.1:8080\/?$/.test(cmd)){
      const c=[...containers.values(),...pods.values()].find(c=>c.state==='running'&&c.port==='127.0.0.1:8080:80');
      return c&&c.image.endsWith('nginx:1.27')?ok('HTTP/1.1 200 OK\nServer: nginx/1.27'):fail('curl: (7) Failed to connect to 127.0.0.1 port 8080',7);
    }
    if(cmd==='docker run --rm -v lesson-data:/data alpine:3.20 ls /data'||
       cmd==='docker run --rm -v lesson-data:/data alpine:3.20 ls -a /data'){
      const v=volumes.get('lesson-data');
      if(!v||!hasImage('alpine:3.20'))return fail('Virtual volume or local image missing.');
      // Read-only probe over the mounted virtual data; no retained container.
      return ok(lineJoin([...(cmd.endsWith('-a /data')?['.','..']:[]),...[...v].sort()]));
    }
    if(cmd==='docker compose config --services')
      return stepNo===5?ok(lineJoin(Object.keys(project))):fail('Virtual Compose file not present.');
    if(cmd==='docker compose ps --format "{{.Service}} {{.Status}}"'){
      return ok(lineJoin(Object.keys(project).sort().flatMap(name=>{
        const c=containers.get('lesson-'+name+'-1');
        return c?.state==='running'?[name+' '+stateText(c)]:[];
      })));
    }
    if(cmd==='podman info --format "{{.Host.Security.Rootless}}"')return ok('true');
    if(!mutate)return unknown();
    switch(cmd){
      case 'docker run --rm --memory 128m alpine:3.20 uname -s':
        if(!hasImage('alpine:3.20'))return fail('Prepared local image missing.');
        // Transient container shares the simulated Linux kernel and exits.
        lastAction='128 MiB test exited; automatically removed';
        return ok('Linux');
      case 'docker create --name lesson-demo nginx:1.27':
        return hasImage('nginx:1.27')?create(containers,'lesson-demo','nginx:1.27','2cafdfdc1d60'):fail('Prepared local image missing.');
      case 'docker build -t lesson-web:1 .':{
        const base=/^FROM (\S+)/m.exec(dockerfile)?.[1];
        const copy=/^COPY (\S+) (\S+)/m.exec(dockerfile);
        if(!hasImage(base)||copy?.[1]!=='hello.sh')return fail('Prepared base or build context missing.');
        images.set('lesson-web:1',{repo:'lesson-web',tag:'1',id:'3b97e9f148ab',size:'7.8MB',files:{[copy[2]]:helloScript}});
        lastAction='Tagged image cached';return ok('[+] Building 1.1s (7/7) FINISHED\n => exporting to image\n => naming to docker.io/library/lesson-web:1');
      }
      case 'docker run --rm lesson-web:1':{
        const script=images.get('lesson-web:1')?.files?.['/usr/local/bin/hello'];
        const literal=/^printf '%s\\n' '([^']+)'$/.exec(script??'');
        if(!literal)return fail('Built image or greeting script missing.');
        lastAction='Greeting exited; image retained';return ok(literal[1]);
      }
      case 'docker volume create lesson-data':
        if(!volumes.has('lesson-data'))volumes.set('lesson-data',new Set());
        return ok('lesson-data');
      case 'docker run -d --name lesson-web -p 127.0.0.1:8080:80 nginx:1.27':{
        if(!hasImage('nginx:1.27'))return fail('Prepared local image missing.');
        const result=create(containers,'lesson-web','nginx:1.27','a0dbca24c910',{state:'running',port:'127.0.0.1:8080:80'});
        if(result.code===0)lastAction='Loopback port published';
        return result;
      }
      case 'docker run --rm -v lesson-data:/data alpine:3.20 touch /data/demo':
        if(!volumes.has('lesson-data')||!hasImage('alpine:3.20'))return fail('Virtual named volume or local image missing.');
        volumes.get('lesson-data').add('demo');lastAction='Volume data written';return ok();
      case 'docker compose up -d':{
        if(stepNo!==5||networks.has('lesson_default')||Object.values(project).some(s=>!hasImage(s.image)))
          return fail('Project configuration or prepared images missing, or project already up.');
        networks.add('lesson_default');
        // The provided virtual app command creates its ready marker.
        const appFiles=new Set([project.app.readyFile]);
        const healthy=appFiles.has(project.app.healthFile);
        create(containers,'lesson-app-1',project.app.image,'virtual-app',{state:'running',age:10,healthy,files:appFiles,network:'lesson_default'});
        if(project.web.dependsOn!=='app'||!healthy)return fail('App readiness dependency not met.');
        create(containers,'lesson-web-1',project.web.image,'virtual-web',{state:'running',age:10,network:'lesson_default'});
        lastAction='App healthy before web start';
        return ok('[+] Running 3/3\n Network lesson_default Created\n Container lesson-app-1 Started\n Container lesson-web-1 Started');
      }
      case 'docker compose down':
        if(!networks.has('lesson_default')||!containers.has('lesson-app-1')||!containers.has('lesson-web-1'))
          return fail('Virtual project is not running.');
        containers.delete('lesson-web-1');containers.delete('lesson-app-1');networks.delete('lesson_default');
        lastAction='Project resources removed';return ok('[+] Running 3/3\n Container lesson-web-1 Removed\n Container lesson-app-1 Removed\n Network lesson_default Removed');
      case 'IMAGE=docker.io/library/nginx:1.27':
        if(!hasImage('docker.io/library/nginx:1.27','podman'))return fail('Prepared local Podman image missing.');
        imageVariable='docker.io/library/nginx:1.27';return ok();
      case 'podman run --pull=never -d --name demo -p 127.0.0.1:8080:80 "$IMAGE"':
        if(!imageVariable||!hasImage(imageVariable,'podman'))return fail('Set the preloaded image reference; registry pulls are unsupported.');
        return create(pods,'demo',imageVariable,'cd3f1876d190',{state:'running',age:10,port:'127.0.0.1:8080:80'});
      default:break;
    }
    if((m=/^(docker|podman) (start|stop|rm) (lesson-demo|lesson-web|demo)$/.exec(cmd)))
      return lifecycle(m[1]==='docker'?containers:pods,m[2],m[3]);
    return unknown();
  }
  function status(){
    const collection=stepNo===6?pods:containers;
    return [
      (stepNo===6?podImages.size:images.size)+' local image(s)',
      collection.size+' container(s) • '+[...collection.values()].filter(c=>c.state==='running').length+' running',
      stepNo===4||stepNo===7?volumes.size+' volume(s) • '+[...volumes.values()].reduce((n,v)=>n+v.size,0)+' entries':
        stepNo===5?(networks.has('lesson_default')?'Project network active':'No project network'):
        stepNo===6?'Rootless • '+(imageVariable?'local image selected':'no IMAGE selected'):lastAction,
    ];
  }
  return {run,status};
}
export function containerLab(number,section){
  const checks=section.cards.flatMap(card=>card.commands), commands=checks.map(c=>c.command);
  const model=runtimeModel(number);let next=0;
  const done=()=>next===checks.length;
  return {
    goal:'Virtual simulation: '+section.goal+' Use the guided commands in order. No host changes.',
    commands,
    status:()=>['Virtual · containers',next?checks[next-1].badge:'Ready',next+'/'+checks.length+' checks',...model.status()],
    run(input){
      const cmd=typeof input==='string'?input.trim():'';
      if(cmd.length>200||/[\r\n]/.test(cmd))return {...unknown(),solved:false};
      const planned=!done()&&cmd===commands[next];
      if(!planned&&!done()&&commands.slice(next+1).includes(cmd))return {code:2,err:'Run the preceding guided check first; no state changed.',solved:false,hint:'Next: '+commands[next]};
      const result=model.run(cmd,planned);
      if(!planned)return {...result,solved:false,hint:result.code===127?'Use the guided command or inspect supported virtual resources.':'Exploratory inspection; no guided progress awarded.'};
      const check=checks[next];
      if(result.code!==check.code||(result.out??'').trim()!==check.out.trim())return {...result,solved:false,hint:'The virtual check did not reach its expected state. Reset to retry.'};
      next++;
      return {...result,solved:done(),hint:done()?'All virtual checks complete.':'Evidence recorded. Continue with the next guided command.'};
    },
  };
}
