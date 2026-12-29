// Section 26: process-local state and shell startup, all fictional fixtures.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',gold='#ffdf94',blue='#9ccaff',rose='#ffb4a9',pale='#dce4e5',teal='#398d81',muted='#aab9c2';
const START=[0,4600,9400],DURATION=15000;
const phase=t=>t<4600?0:t<9400?1:2;
const within=(t,i)=>ramp(t,START[i]+160,START[i]+1450);
function board(part,k,captions){
 const D=draw(k),w=D.world('#e6eef4','#b9cfde',['#aec6d2','#8dabb9'],160);
 D.R(w,-308,-208,616,50,ink,12);D.X(w,0,-176,part.label,'xl');
 const chips=part.visual.slice(1,4).map((v,i)=>{
  const name=String(v).split('|').join(' → '),g=D.g(w,(i-1)*205,143),bg=D.R(g.g,-99,-17,198,34,paper,8);
  D.X(g.g,-82,5,String(i+1),'head',ink);
  const short=name.length>23?name.slice(0,21)+'…':name;
  D.X(g.g,8,5,short,short.length>16?'sm':'head',ink);
  k.info(g,name,captions[i]+'. '+part.key);g.g.dataset.explorePhase=String(i);return bg;
 });
 const cap=D.cap();
 return {D,w,k,finish(fn){return [DURATION,t=>{const i=phase(t);chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));fn(i,t);tell(cap,t,captions.map((s,n)=>[START[n],s]));k.look=0},DURATION*.82]}};
}
function panel(D,w,x,y,width,height,title){
 const g=D.g(w,x,y),bg=D.R(g.g,-width/2,-height/2,width,height,paper,10);
 D.R(g.g,-width/2+6,-height/2+6,width-12,26,ink,6);
 D.X(g.g,0,-height/2+24,title,'head',paper);
 return {g,bg};
}
function note(D,w,text){return D.pill(w,0,105,text,{size:'head',tone:paper,colour:ink});}
function arrow(D,w,x1,y,x2){return D.L(w,'M'+x1+' '+y+'H'+x2+'m-9 -5l9 5-9 5',muted,3);}
function scope(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const parent=panel(D,w,-166,-31,249,173,'Current shell');
 const child=panel(D,w,166,-31,249,173,c.target??'Child program');
 const parentLoc=D.R(parent.g.g,-108,-42,216,40,pale,5);
 D.X(parent.g.g,0,-27,'Shell variable','sm',ink);
 const local=D.X(parent.g.g,0,-10,'','head',ink);
 const parentEnv=D.R(parent.g.g,-108,8,216,45,pale,5);
 D.X(parent.g.g,0,24,'Exported environment','sm',ink);
 const exported=D.X(parent.g.g,0,42,'','head',ink);
 const childEnv=D.R(child.g.g,-108,-42,216,40,pale,5);
 D.X(child.g.g,0,-27,'Environment','sm',ink);
 const childVal=D.X(child.g.g,0,-10,'','head',ink);
 D.R(child.g.g,-108,8,216,45,ink,5);
 D.X(child.g.g,0,24,'Result / state','sm',paper);
 const result=D.X(child.g.g,0,42,'','head',mint);
 const path=arrow(D,w,-40,-31,40),dot=D.ball(w,8,'teal');
 const msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  const [l,e,v,r,transfer]=c.states[i];local.set(l);exported.set(e);childVal.set(v);result.set(r);
  D.paint(parentLoc,l==='unset'?pale:blue);D.paint(parentEnv,e==='absent'?pale:mint);D.paint(childEnv,v==='absent'?rose:v==='not started'||v==='exited'?pale:mint);
  D.paint(parent.bg,transfer?paper:gold);D.paint(child.bg,transfer?gold:paper);
  path.style.stroke=transfer===1?teal:muted;dot.move(-40+80*within(t,i),-31);k.vis(dot,transfer===1?1-within(t,i):0);
  msg.set(c.notes?.[i]??c.caps[i]);
 });
}
function lookup(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const rows=c.rows.map(([name,value],n)=>{
  const y=-85+n*60,g=D.g(w,-75,y),bg=D.R(g.g,-218,-20,436,46,paper,7);
  D.X(g.g,-198,9,name,'head',ink,'start');D.X(g.g,194,9,value,'head',ink,'end');return {g,bg};
 });
 const out=panel(D,w,230,-25,130,178,'Output');
 const value=D.X(out.g.g,0,-7,c.value,'head',ink),status=D.X(out.g.g,0,26,'','sm',ink);
 const track=arrow(D,w,145,-25,164),dot=D.ball(w,7,'teal'),msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  rows.forEach(({bg},n)=>D.paint(bg,i===1&&n===c.pick?gold:i===2&&n===c.pick?mint:paper));
  k.vis(value,i===2?1:0);status.set(i===0?'select entry':i===1?'read value':'one value');
  track.style.stroke=i===2?teal:muted;dot.move(145+19*within(t,2),-25);k.vis(dot,i===2?1-within(t,2):0);msg.set(c.caps[i]);
 });
}
function paths(part,k,resolve){
 const caps=resolve?['Bash resolves the command name','Search the directories in PATH order','Selected executable: /usr/bin/grep']:['PATH is one colon-separated string','Split into ordered directory entries','Search starts with /usr/local/bin'];
 const b=board(part,k,caps),{D,w}=b;
 D.R(w,-294,-126,588,39,ink,7);D.X(w,0,-101,resolve?'command -v grep':'/usr/local/bin:/usr/bin:/bin','lg',mint);
 const boxes=['/usr/local/bin','/usr/bin','/bin'].map((v,n)=>{
  const p=panel(D,w,(n-1)*202,-10,182,135,v);
  const f=D.folder(p.g.g,'amber');f.move(0,1);
  const status=D.X(p.g.g,0,51,'','sm',ink);return {p,status};
 });
 const arrows=[arrow(D,w,-110,-10,-92),arrow(D,w,92,-10,110)],dot=D.ball(w,7,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  const selected=resolve?(i===0?-1:i===1?0:1):(i===0?-1:i===1?Math.min(2,Math.floor(within(t,1)*3)):0);
  boxes.forEach(({p,status},n)=>{
   D.paint(p.bg,n===selected?gold:resolve&&i===2&&n===1?mint:paper);
   status.set(resolve?(i===0?'not searched':n===0?'no grep here':n===1&&i===2?'grep selected':'not selected'):(i===0?'directory '+(n+1):'search position '+(n+1)));
  });
  arrows.forEach((a,n)=>a.style.stroke=i>0&&n<selected?teal:muted);
  dot.move(-110+18*within(t,i),-10);k.vis(dot,i===2&&resolve?1-within(t,i):0);msg.set(caps[i]);
 });
}
function configFile(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const file=panel(D,w,-152,-31,280,180,c.file);
 const doc=D.paper(file.g.g,210,104,'white',0);doc.move(0,11);
 D.X(doc.g,0,-8,c.comment,'sm',ink);D.X(doc.g,0,18,'export COURSE=linux','head',ink);
 const shell=panel(D,w,166,-31,249,180,c.target);
 D.R(shell.g.g,-108,-36,216,35,ink,5);
 const command=D.X(shell.g.g,0,-13,'','head',mint);
 const rows=D.R(shell.g.g,-108,11,216,40,pale,5);
 const state=D.X(shell.g.g,0,36,'','head',ink);
 const a=arrow(D,w,-10,-31,40),dot=D.ball(w,8,'teal'),msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  const [cmd,value,apply]=c.states[i];command.set(cmd);state.set(value);D.paint(rows,apply?mint:pale);
  D.paint(file.bg,i<2?gold:paper);D.paint(shell.bg,i===2?mint:paper);
  a.style.stroke=apply?teal:muted;dot.move(-10+50*within(t,i),-31);k.vis(dot,apply?1-within(t,i):0);msg.set(c.caps[i]);
 });
}
function profiles(part,k){
 const caps=['Login Bash reads the system profile first','Check personal files in priority order','First readable file here is ~/.profile'];
 const b=board(part,k,caps),{D,w}=b;
 const top=panel(D,w,-195,-30,190,175,'System startup');
 const p=D.paper(top.g.g,118,80,'white',2);p.move(0,0);
 D.X(top.g.g,0,57,'/etc/profile','head',ink);
 const files=['.bash_profile','.bash_login','.profile'];
 const rows=files.map((v,n)=>{
  const g=D.g(w,123,-85+n*59),r=D.R(g.g,-165,-18,330,43,paper,7);
  D.X(g.g,-145,10,v,'head',ink,'start');const s=D.X(g.g,145,10,'','head',ink,'end');return {r,s};
 });
 const a=arrow(D,w,-99,-30,-43),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  D.paint(top.bg,i===0?gold:paper);
  const selected=i===1?Math.min(1,Math.floor(within(t,1)*2)):i===2?2:-1;
  rows.forEach(({r,s},n)=>{D.paint(r,n===selected?(n===2?mint:gold):paper);s.set(i===0?'not checked':n<2?'absent':i===2?'first readable':'next');});
  a.style.stroke=i>0?teal:muted;dot.move(-99+56*within(t,i),-30);k.vis(dot,i===1?1-within(t,i):0);msg.set(caps[i]);
 });
}
const L='COURSE=linux',C='COURSE=child',P='COURSE=parent',B='COURSE=lab',E='COURSE=demo',abs='absent',unset='unset',none='not started',exit='exited';
const s=(caps,states,target)=>({caps,states,target});
const configs={
 '1-1':s(['COURSE is initially unset','export sets value and attribute','Future child receives linux'],[[unset,abs,none,'waiting',0],[L,L,none,'exported',0],[L,L,L,'inherited',1]]),
 '1-2':s(['Parent exports COURSE=linux','Child inherits its own copy','Child exports child; parent stays linux'],[[L,L,none,'waiting',0],[L,L,L,'inherited',1],[L,L,C,'child',0]],'Child Bash'),
 '1-3':s(['Child process has exited','Parent still exports linux','printenv confirms parent value'],[[L,L,exit,'exited',0],[L,L,none,'waiting',0],[L,L,L,'linux',1]],'New printenv'),
 '2-2':s(['Prepared parent exports linux','Start printenv with inherited entries','Baseline output is linux'],[[L,L,none,'waiting',0],[L,L,L,'inherited',1],[L,L,L,'linux',0]],'printenv COURSE'),
 '2-3':s(['Parent environment remains linux','env supplies demo only to this run','Invoked program prints demo'],[[L,L,none,'waiting',0],[L,L,E,'override',1],[L,L,E,'demo',0]],'Temporary command'),
 '2-4':s(['Temporary program has exited','Original shell still exports linux','New printenv again reports linux'],[[L,L,exit,'exited',0],[L,L,none,'waiting',0],[L,L,L,'linux',1]],'New printenv'),
 '4-1':s(['COURSE begins unset','Assign linux in current shell','Export table still has no COURSE'],[[unset,abs,none,'waiting',0],[L,abs,none,'local only',0],[L,abs,abs,'not inherited',2]]),
 '4-2':s(['COURSE exists in shell only','Child environment lacks COURSE','printenv: no output, exit 1'],[[L,abs,none,'waiting',0],[L,abs,abs,'no entry',2],[L,abs,abs,'exit 1',2]],'printenv COURSE'),
 '4-3':s(['Local COURSE is already linux','export marks the existing name','The next child can inherit linux'],[[L,abs,none,'waiting',0],[L,L,none,'marked export',0],[L,L,L,'inherited',1]]),
 '4-4':s(['COURSE has export attribute','printenv receives linux','Output confirms inheritance'],[[L,L,none,'waiting',0],[L,L,L,'inherited',1],[L,L,L,'linux',0]],'printenv COURSE'),
 '6-3':s(['Parent exports COURSE=parent','env -u removes child entry only','Login .profile exports linux'],[[P,P,none,'waiting',0],[P,P,abs,'env -u COURSE',1],[P,P,L,'linux',0]],'Login Bash'),
 '6-4':s(['Login child exits with its own value','Original shell remains parent','printenv reports parent'],[[P,P,exit,'exited',0],[P,P,none,'waiting',0],[P,P,P,'parent',1]],'New printenv'),
 '7-1':s(['COURSE begins unset','Export COURSE=lab','Future child receives lab'],[[unset,abs,none,'waiting',0],[B,B,none,'exported',0],[B,B,B,'inherited',1]]),
 '7-2':s(['Parent exports COURSE=lab','bash -c receives the exported value','Child prints lab; files unchanged'],[[B,B,none,'waiting',0],[B,B,B,'inherited',1],[B,B,B,'lab',0]],'Child Bash'),
};
const files={
 '5-1':{file:'~/.bashrc',comment:'# Lab interactive setting',target:'Review only',caps:['Interactive non-login Bash uses .bashrc','cat reads the trusted startup file','Review code; do not execute yet'],states:[['not read','unchanged',0],['cat ~/.bashrc','file read',0],['review complete','not executed',0]]},
 '5-2':{file:'~/.bashrc',comment:'# Lab interactive setting',target:'Current shell',caps:['Current shell has not loaded setting','source runs the reviewed file here','Current shell exports COURSE=linux'],states:[['old shell','COURSE unset',0],['source ~/.bashrc',L,1],['current shell',L,1]]},
 '5-3':{file:'~/.bashrc',comment:'# Lab interactive setting',target:'Child printenv',caps:['Reviewed file contains export','Current shell has applied the file','printenv confirms linux'],states:[['startup file',L,0],['source applied',L,1],['printenv COURSE','linux',1]]},
 '6-2':{file:'~/.profile',comment:'# Reviewed login settings',target:'Review only',caps:['Login startup can use .profile','cat displays the reviewed file','It explicitly exports COURSE=linux'],states:[['not read','unchanged',0],['cat ~/.profile','file read',0],['review complete',L,0]]},
};
export function envScene(part,k){
 const id=part?.scene?.match(/^env-workflow-(\d+-\d+)$/)?.[1];
 if(!id)return null;
 if(configs[id])return scope(part,k,configs[id]);
 if(files[id])return configFile(part,k,files[id]);
 if(id==='2-1')return lookup(part,k,{rows:[['HOME','/home/alex'],['USER','alex'],['SHELL','/bin/bash']],pick:0,value:'/home/alex',caps:['Environment contains multiple entries','Select only HOME with printenv HOME','Only /home/alex is returned']});
 if(id==='3-1'||id==='3-2')return paths(part,k,id==='3-2');
 if(id==='6-1')return profiles(part,k);
 return null;
}
