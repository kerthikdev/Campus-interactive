// Section 31: browser-local container diagrams using synthetic engine fixtures.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',gold='#ffdf94',blue='#9ccaff',rose='#ffb4a9',pale='#dce4e5',teal='#398d81',muted='#aab9c2';
const START=[0,4600,9400],DURATION=15000;
const phase=t=>t<4600?0:t<9400?1:2,within=(t,i)=>ramp(t,START[i]+160,START[i]+1450);
function board(part,k,captions){
 const D=draw(k),w=D.world('#e7eff5','#b5cddb',['#b4ced8','#86a7b9'],160);
 D.R(w,-308,-208,616,50,ink,12);D.X(w,0,-176,part.label,'xl');
 const chips=part.visual.slice(1,4).map((v,i)=>{
  const name=String(v).split('|').join(' → '),g=D.g(w,(i-1)*205,143),bg=D.R(g.g,-99,-17,198,34,paper,8);
  D.X(g.g,-82,5,String(i+1),'head',ink);const short=name.length>23?name.slice(0,21)+'…':name;
  D.X(g.g,8,5,short,short.length>16?'sm':'head',ink);k.info(g,name,captions[i]+'. '+part.key);g.g.dataset.explorePhase=String(i);return bg;
 });
 const cap=D.cap();
 return {D,w,k,finish(fn){return [DURATION,t=>{const i=phase(t);chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));fn(i,t);tell(cap,t,captions.map((s,n)=>[START[n],s]));k.look=0},DURATION*.82]}};
}
function panel(D,w,x,y,width,height,title){
 const g=D.g(w,x,y),bg=D.R(g.g,-width/2,-height/2,width,height,paper,10);
 D.R(g.g,-width/2+6,-height/2+6,width-12,26,ink,6);
 D.X(g.g,0,-height/2+24,title,'head',paper);return {g,bg};
}
function note(D,w,text){return D.pill(w,0,105,text,{size:'head',tone:paper,colour:ink});}
function arrow(D,w,x1,y1,x2,y2){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,x=x2-10*ux,y=y2-10*uy;
 return D.L(w,'M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x+5*uy)+' '+(y-5*ux)+'L'+x2+' '+y2+'L'+(x-5*uy)+' '+(y+5*ux),muted,3);
}
function layers(D,p,x,y,labels){
 const g=D.g(p,x,y);const r=labels.map((s,n)=>{const yy=(n-(labels.length-1)/2)*31;const bg=D.R(g.g,-80,yy-12,160,26,n===0?blue:mint,4);D.X(g.g,0,yy+6,s,'head',ink);return bg;});return {g,r};
}
function imageProcess(part,k,limited){
 const caps=limited?['Linux host has one shared kernel','Namespaces isolate views; cgroups limit use','Run returns Linux; test container removed']:['Prepared Alpine image is stored locally','A container executes from an image','Container processes use the host kernel'];
 const b=board(part,k,caps),{D,w}=b;
 const im=panel(D,w,-178,-50,222,148,'Local image');
 const stack=layers(D,im.g.g,0,7,['alpine:3.20','7.8 MB']);
 const proc=panel(D,w,130,-50,306,148,'Illustrative container');
 const scope=D.R(proc.g.g,-130,-25,260,81,pale,8);
 const running=D.O(proc.g.g,-92,13,12,teal);const name=D.X(proc.g.g,15,-3,'','head',ink),policy=D.X(proc.g.g,15,32,'','head',ink);
 const kernel=D.R(w,-288,43,576,33,ink,6);D.X(w,0,65,'Shared Linux kernel','head',paper);
 const a=arrow(D,w,-66,-50,-25,-50),z=arrow(D,w,130,25,130,42),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  D.paint(im.bg,i===0?gold:paper);D.paint(proc.bg,i===1?gold:paper);D.paint(scope,i===1?mint:pale);
  name.set(i===0?'not executing':i===2&&limited?'removed':'process active');
  policy.set(limited?(i===0?'no running test':i===1?'memory cap: 128 MiB':'output: Linux'):(i===0?'image only':i===1?'namespace view':'host kernel services'));
  k.vis(running,i===0||limited&&i===2?0:1);a.style.stroke=i===1?teal:muted;z.style.stroke=i===2&&!limited?teal:muted;
  dot.move(i===1?-66+41*within(t,1):130,i===1?-50:25+17*within(t,2));k.vis(dot,i===1||i===2&&!limited?1-within(t,i):0);msg.set(caps[i]);
 });
}
function lifecycle(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const src=panel(D,w,-185,-30,206,178,'Source image');
 layers(D,src.g.g,0,-6,[c.image,'read-only layers']);
 D.X(src.g.g,0,63,'Retained','head',ink);
 const dest=panel(D,w,120,-30,343,178,c.name);
 const rw=D.R(dest.g.g,-144,-27,288,43,blue,6),status=D.X(dest.g.g,0,0,'','head',ink);
 const pr=D.R(dest.g.g,-144,25,288,37,pale,6),process=D.X(dest.g.g,0,48,'','head',ink);
 const a=arrow(D,w,-81,-30,-53,-30),dot=D.ball(w,8,'teal'),msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  const [state,run,exists]=c.states[i];status.set(state);process.set(run);
  D.paint(src.bg,mint);D.paint(dest.bg,i===1?gold:paper);D.paint(rw,exists?blue:pale);D.paint(pr,run==='process running'?mint:pale);
  a.style.stroke=exists?teal:muted;dot.move(-81+28*within(t,i),-30);k.vis(dot,exists&&i===1?1-within(t,1):0);msg.set(c.caps[i]);
 });
}
function build(part,k){
 const caps=['Review FROM, COPY and CMD in Dockerfile','Use prepared Alpine base; add hello.sh','Tag built image lesson-web:1'];
 const b=board(part,k,caps),{D,w}=b;
 const src=panel(D,w,-137,-28,315,180,'Dockerfile');
 const rows=['FROM alpine:3.20','COPY hello.sh','→ /usr/local/bin/hello','CMD [sh, /usr/local/bin/hello]'].map((v,n)=>{
  const bg=D.R(src.g.g,-141,-45+n*28,282,25,pale,4);D.X(src.g.g,-134,-28+n*28,v,'sm',ink,'start');return bg;
 });
 const dst=panel(D,w,182,-28,213,180,'Build output');
 const stack=layers(D,dst.g.g,0,-8,['Alpine base','Added hello.sh','CMD metadata']);
 const tag=D.X(dst.g.g,0,64,'lesson-web:1','head',ink),a=arrow(D,w,22,-28,75,-28),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  rows.forEach((r,n)=>D.paint(r,i===0&&n===0||i===1&&(n===1||n===2)||i===2&&n===3?gold:pale));
  stack.r.forEach((r,n)=>D.paint(r,n<=i?mint:pale));
  k.vis(stack.g,i===0?.25:1);k.vis(tag,i===2?1:0);a.style.stroke=i>0?teal:muted;
  dot.move(22+53*within(t,i),-28);k.vis(dot,i===1?1-within(t,1):0);D.paint(dst.bg,i===2?mint:paper);msg.set(caps[i]);
 });
}
function ports(part,k,rootless=false){
 const caps=rootless?['Verify rootless mode: true','Use prepared nginx:1.27 without pulling','Run demo using loopback port 8080 to 80']:['Create named volume lesson-data','Bind host loopback 8080 to container port 80','Virtual HTTP request returns 200 OK'];
 const b=board(part,k,caps),{D,w}=b;
 const host=panel(D,w,-202,-29,184,178,rootless?'Ordinary user':'Local client');
 const bind=panel(D,w,0,-29,182,178,rootless?'Rootless runtime':'Published port');
 const service=panel(D,w,202,-29,184,178,rootless?'demo':'lesson-web');
 const a=D.R(host.g.g,-72,-35,144,53,ink,6);D.X(host.g.g,0,-16,rootless?'rootless: true':'127.0.0.1','head',mint);D.X(host.g.g,0,7,rootless?'user scope':'port 8080','head',paper);
 D.X(host.g.g,0,52,rootless?'no host root':'loopback only','sm',ink);
 const f=D.R(bind.g.g,-72,-35,144,53,blue,6);D.X(bind.g.g,0,-14,rootless?'nginx:1.27':'8080 → 80','head',ink);
 D.X(bind.g.g,0,7,rootless?'--pull=never':'local bind','sm',ink);
 const status=D.X(bind.g.g,0,52,'','sm',ink);
 const dest=D.R(service.g.g,-72,-35,144,53,ink,6);
 D.X(service.g.g,0,-14,'nginx:1.27','head',mint);D.X(service.g.g,0,7,'port 80','head',paper);
 const result=D.X(service.g.g,0,52,'','head',ink);
 const ar=arrow(D,w,-109,-29,-92,-29),z=arrow(D,w,92,-29,109,-29),dot=D.ball(w,7,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  D.paint(host.bg,i===0?gold:paper);D.paint(bind.bg,i===1?gold:paper);D.paint(service.bg,i===2?mint:paper);
  status.set(i===0?(rootless?'no pull':'lesson-data'):'mapping ready');
  result.set(i===2?(rootless?'running':'HTTP 200 OK'):'not tested');
  ar.style.stroke=i>0?teal:muted;z.style.stroke=i===2?teal:muted;
  dot.move(i===1?-109+17*within(t,1):92+17*within(t,2),-29);k.vis(dot,i>0?1-within(t,i):0);msg.set(caps[i]);
 });
}
function volume(part,k){
 const caps=['Temporary Alpine writes /data/demo','Remove the separate web container','Named volume remains; a new run reads demo'];
 const b=board(part,k,caps),{D,w}=b;
 const left=panel(D,w,-173,-30,238,175,'Disposable containers');
 const task=D.R(left.g.g,-101,-38,202,42,blue,5),taskText=D.X(left.g.g,0,-12,'','head',ink);
 const web=D.R(left.g.g,-101,15,202,42,pale,5),webText=D.X(left.g.g,0,41,'','head',ink);
 const right=panel(D,w,173,-30,238,175,'Named volume');
 const cylinder=D.g(right.g.g,0,0);D.R(cylinder.g,-78,-32,156,64,blue,7);D.O(cylinder.g,0,-32,78,'steel',13);D.O(cylinder.g,0,32,78,blue,13);
 D.X(cylinder.g,0,-2,'lesson-data','head',ink);const file=D.X(cylinder.g,0,21,'demo','head',ink);
 const a=arrow(D,w,-53,-30,53,-30),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  taskText.set(i===0?'Alpine writes demo':i===1?'Alpine exited':'New Alpine reads demo');
  webText.set(i===0?'lesson-web running':i===1?'lesson-web removed':'lesson-web absent');
  D.paint(task,i!==1?mint:pale);D.paint(web,i===0?blue:pale);D.paint(right.bg,mint);
  k.vis(file,i===0?within(t,0):1);a.style.stroke=i!==1?teal:muted;dot.move(i===2?53-106*within(t,2):-53+106*within(t,0),-30);k.vis(dot,i!==1?1-within(t,i):0);msg.set(caps[i]);
 });
}
function compose(part,k,health){
 const caps=health?['Read each service status separately','app is healthy; web is only running','Compose down removes project containers and network']:['Validate services from compose.yaml','Start web and app containers','Project network enables service-name discovery'];
 const b=board(part,k,caps),{D,w}=b;
 const top=D.R(w,-135,-132,270,39,ink,7);D.X(w,0,-106,health?'Compose service status':'compose.yaml','lg',paper);
 const services=['web','app'].map((name,n)=>{
  const p=panel(D,w,(n*2-1)*152,-29,265,128,name);
  const block=D.R(p.g.g,-110,-9,220,53,blue,7),text=D.X(p.g.g,0,15,'','head',ink);
  D.X(p.g.g,0,35,health?'service status':name==='web'?'lesson-web-1':'lesson-app-1','sm',ink);return {p,block,text};
 });
 const net=D.R(w,-280,52,560,31,pale,6),netText=D.X(w,0,73,'lesson_default','head',ink);
 const path=arrow(D,w,-18,-25,18,-25),dot=D.ball(w,7,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  services.forEach(({p,block,text},n)=>{
   const state=health?(i===2?'removed':n===1?'healthy':'running'):(i===0?'validated':i===1?'started':'reachable by name');
   text.set(state);D.paint(block,health&&i===2?pale:health&&i===1&&n===1?mint:blue);D.paint(p.bg,i===1?gold:paper);
  });
  D.paint(net,health&&i===2?pale:i>0?mint:pale);netText.set(health&&i===2?'lesson_default removed':!health&&i===0?'project network planned':'lesson_default');
  path.style.stroke=!health&&i===2?teal:muted;dot.move(-18+36*within(t,i),-25);k.vis(dot,!health&&i===2?1-within(t,2):0);msg.set(caps[i]);
 });
}
function inventory(part,k,storage){
 const caps=storage?['Inspect storage separately from workloads','Inspect available network names','Volume and network lifecycles are independent']:['List locally available image tags','Inspect stopped container status','An image tag does not imply a running service'];
 const b=board(part,k,caps),{D,w}=b;
 const a=panel(D,w,-154,-29,270,178,storage?'Named volume':'Image inventory');
 const z=panel(D,w,154,-29,270,178,storage?'Network inventory':'Container inventory');
 const l=layers(D,a.g.g,0,-3,storage?['lesson-data','retained data']:['nginx:1.27','alpine:3.20']);
 const r=layers(D,z.g.g,0,-3,storage?['bridge','lesson_default']:['lesson-web','Exited (0)']);
 const bottom=D.X(z.g.g,0,63,storage?'independent objects':'not serving requests','sm',ink);
 const msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  D.paint(a.bg,i===0?gold:paper);D.paint(z.bg,i===1?gold:paper);
  k.vis(l.g,i===0?Math.max(.1,within(t,0)):1);k.vis(r.g,i===0?0:i===1?within(t,1):1);
  l.r.forEach(r=>D.paint(r,i===2?mint:blue));r.r.forEach(r=>D.paint(r,i===2&&storage?mint:i===2?rose:blue));
  k.vis(bottom,i===2?1:0);msg.set(caps[i]);
 });
}
const lifecycleConfig={
 '2-1':{name:'lesson-demo',image:'nginx:1.27',caps:['Prepared image is available','docker create makes a stopped container','docker start launches its process'],states:[['not created','not running',false],['created · writable layer','not running',true],['running · writable layer','process running',true]]},
 '2-2':{name:'lesson-demo',image:'nginx:1.27',caps:['Inspect the running container','Stop ends process but retains container','Remove container; source image retained'],states:[['Up 4 seconds','process running',true],['stopped · writable layer','not running',true],['container absent','layer removed',false]]},
 '3-2':{name:'Disposable container',image:'lesson-web:1',caps:['Tag lesson-web:1 references image','Run prints Hello from the lab','--rm cleans container; image remains'],states:[['not started','image ready',false],['temporary writable layer','Hello from the lab',true],['container absent','layer removed',false]]},
 '6-2':{name:'Rootless demo',image:'nginx:1.27',caps:['Inspect demo: Up 10 seconds','Stop named demo process','Remove only the stopped demo'],states:[['Up 10 seconds','process running',true],['stopped · writable layer','not running',true],['container absent','layer removed',false]]},
};
export function containersScene(part,k){
 const id=part?.scene?.match(/^containers-(\d+-\d+)$/)?.[1];if(!id)return null;
 if(lifecycleConfig[id])return lifecycle(part,k,lifecycleConfig[id]);
 if(id==='1-1'||id==='1-2')return imageProcess(part,k,id==='1-2');
 if(id==='3-1')return build(part,k);
 if(id==='4-1'||id==='6-1')return ports(part,k,id==='6-1');
 if(id==='4-2')return volume(part,k);
 if(id==='5-1'||id==='5-2')return compose(part,k,id==='5-2');
 if(id==='7-1'||id==='7-2')return inventory(part,k,id==='7-2');
 return null;
}
