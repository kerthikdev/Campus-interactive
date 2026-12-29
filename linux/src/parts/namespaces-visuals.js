// Section 29: synthetic namespace resource views. Nothing operates on the host.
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
function row(D,p,y,label,value,width=210){
 const r=D.R(p.g.g,-width/2,y-16,width,35,pale,5);
 D.X(p.g.g,-width/2+9,y+6,label,'sm',ink,'start');
 const t=D.X(p.g.g,width/2-8,y+6,value,'head',ink,'end');return {r,t};
}
function comparison(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const core=D.R(w,-132,-132,264,41,ink,8);D.X(w,0,-106,c.header??'One Linux kernel','lg',paper);
 const left=panel(D,w,-155,-7,270,155,c.left),right=panel(D,w,155,-7,270,155,c.right);
 const l=c.labels.map((s,n)=>row(D,left,-17+n*44,s,'',230));
 const r=c.labels.map((s,n)=>row(D,right,-17+n*44,s,'',230));
 const a=arrow(D,w,-55,-89,-155,-86),z=arrow(D,w,55,-89,155,-86);
 const dot=D.ball(w,8,'teal'),msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  const values=c.states[i];l.forEach(({r,t},n)=>{t.set(values[0][n]);D.paint(r,values[0][n]==='absent'?pale:blue);});
  r.forEach(({r,t},n)=>{t.set(values[1][n]);D.paint(r,values[1][n]==='absent'?pale:mint);});
  D.paint(left.bg,i===1?gold:paper);D.paint(right.bg,i===2?gold:paper);
  a.style.stroke=i>0?teal:muted;z.style.stroke=i===2?teal:muted;
  dot.move(i===1?-55-100*within(t,1):55+100*within(t,2),-89);k.vis(dot,i>0?1-within(t,i):0);msg.set(c.caps[i]);
 });
}
function evidence(part,k,c){
 const b=board(part,k,c.caps),{D,w}=b;
 const left=panel(D,w,-190,-29,218,175,c.title);
 const doc=D.paper(left.g.g,168,100,'white',0);doc.move(0,10);
 c.lines.forEach((s,n)=>D.X(doc.g,0,-14+n*24,s,s.length>20?'sm':'head',ink));
 const right=panel(D,w,120,-29,350,175,c.result??'Inspected evidence');
 const rows=c.rows.map(([label,v],n)=>row(D,right,-36+n*36,label,v,316));
 const ar=arrow(D,w,-80,-29,-55,-29),dot=D.ball(w,7,'teal'),msg=note(D,w,c.caps[0]);
 return b.finish((i,t)=>{
  D.paint(left.bg,i===0?gold:paper);D.paint(right.bg,i===2?mint:paper);
  rows.forEach(({r,t},n)=>{D.paint(r,i===1&&n===0?gold:i===2?mint:pale);k.vis(t,i===2||i===1&&n===0?1:0);});
  ar.style.stroke=i>0?teal:muted;dot.move(-80+25*within(t,i),-29);k.vis(dot,i===1?1-within(t,1):0);msg.set(c.caps[i]);
 });
}
function pid(part,k,processView){
 const caps=processView?['Inside procfs matches the PID namespace','bash is PID 1; ps is its child PID 7','exit returns to the outer shell']:['One task has an outer and inner PID','Fork in a new PID namespace','Outer PID 420 appears as inner PID 1'];
 const b=board(part,k,caps),{D,w}=b;
 const host=panel(D,w,-159,-30,266,183,'Ancestor PID view');
 const hp=row(D,host,-32,'Lab bash','420',230),hostNote=D.X(host.g.g,0,45,'Can see nested tasks','sm',ink);
 const inner=panel(D,w,159,-30,266,183,'Private PID view');
 const bash=row(D,inner,-32,'bash · PPID 0','PID 1',230);
 const ps=row(D,inner,16,'ps · PPID 1','PID 7',230);
 const a=arrow(D,w,-25,-62,25,-62),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  D.paint(host.bg,i===0||processView&&i===2?gold:paper);D.paint(inner.bg,i===1||!processView&&i===2?mint:paper);
  k.vis(bash.t,i===0&&!processView?0:1);k.vis(ps.t,processView&&i===1?1:0);
  D.paint(ps.r,processView&&i===1?mint:pale);
  D.paint(bash.r,processView&&i===2?pale:mint);
  if(processView){bash.t.set(i===2?'exited':'PID 1');ps.t.set('PID 7');}
  a.style.stroke=i>0?teal:muted;dot.move(-25+50*within(t,i),-62);k.vis(dot,i===1?1-within(t,1):0);msg.set(caps[i]);
 });
}
function mounts(part,k,inside){
 const caps=inside?['Lab mount point is initially empty','Mount memory-backed tmpfs inside only','Verify /mnt/ns-lab; outside stays unchanged']:['Host root mounts have shared propagation','Create a private copy of mount table','Events no longer propagate to the host'];
 const b=board(part,k,caps),{D,w}=b;
 const h=panel(D,w,-160,-28,267,178,'Original mount table'),l=panel(D,w,160,-28,267,178,'Lab mount table');
 const roots=[h,l].map(p=>row(D,p,-31,'/','',231));
 const nodes=[h,l].map(p=>{const f=D.folder(p.g.g,'amber');f.move(-77,21,.65);return D.X(p.g.g,20,26,'','head',ink);});
 const a=arrow(D,w,-25,-30,25,-30),dot=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 return b.finish((i,t)=>{
  roots[0].t.set('shared');roots[1].t.set(i===0&&!inside?'not created':'private');
  nodes[0].set('no lab mount');nodes[1].set(inside&&i>0?'tmpfs mounted':i===0&&!inside?'no private view':'empty /mnt/ns-lab');
  D.paint(h.bg,i===0?gold:paper);D.paint(l.bg,i===2?mint:paper);D.paint(roots[1].r,i>0||inside?mint:pale);
  a.style.stroke=i===1&&!inside?teal:muted;
  dot.move(-25+50*within(t,i),-30);k.vis(dot,!inside&&i===1?1-within(t,1):0);msg.set(caps[i]);
 });
}
function network(part,k,mode){
 const caps=mode===0?['One kernel supports separate network views','Create the lab-a stack','Create lab-b; interfaces and routes separate']:mode===1?['Create two connected veth endpoints','Move each endpoint to its own namespace','Assign 192.0.2.1/30 and 192.0.2.2/30']:['Bring veth-a up','Bring veth-b up','A synthetic echo reply verifies the peer'];
 const b=board(part,k,caps),{D,w}=b;
 const a=panel(D,w,-160,-26,260,177,'lab-a network stack'),z=panel(D,w,160,-26,260,177,'lab-b network stack');
 const ends=[a,z].map((p,n)=>{
  const nic=D.R(p.g.g,-38,-32,76,46,blue,8);
  for(let j=0;j<5;j++)D.R(p.g.g,-26+j*11,-21,7,19,ink,2);
  const name=D.X(p.g.g,0,35,'','head',ink);
  const address=D.X(p.g.g,0,59,'','head',ink);
  return {nic,name,address};
 });
 const cable=D.L(w,'M-30 -31H30',muted,6,'5 4'),packet=D.ball(w,8,'teal'),msg=note(D,w,caps[0]);
 const hostpair=D.g(w,0,-31);
 D.R(hostpair.g,-113,-27,226,54,ink,7);D.X(hostpair.g,0,-5,'Host: veth-a ↔ veth-b','head',paper);D.X(hostpair.g,0,15,'before placement','sm',mint);
 return b.finish((i,t)=>{
  [a,z].forEach((p,n)=>D.paint(p.bg,mode===0?(i>=n+1?mint:paper):mode===2&&i===n?gold:paper));
  ends.forEach(({nic,name,address},n)=>{
   const ready=mode===0?i>=n+1:mode===1?i>0:true;
   k.vis(nic,mode===1&&i===0?0:1);
   D.paint(nic,ready?mode===2&&(i>=n)?mint:blue:pale);
   name.set(mode===0?(ready?'private stack':'not created'):mode===1?(i===0?'not placed':n===0?'veth-a':'veth-b'):(i>=n?'link up':'link down'));
   address.set(mode===0?(ready?'own routes · devices':''):mode===1&&i<2?'':n===0?'192.0.2.1/30':'192.0.2.2/30');
  });
  cable.style.stroke=mode===0?muted:mode===2&&i<2?rose:teal;
  cable.style.opacity=mode===0||mode===1&&i===0?0:1;
  k.vis(hostpair,mode===1&&i===0?1:0);
  const p=within(t,2);packet.move(p<.5?-30+120*p:90-120*p,-31);k.vis(packet,mode===2&&i===2?1:0);msg.set(caps[i]);
 });
}
const compare={
 '1-1':{caps:['Both processes use one shared kernel','Host mount view: 4026531841','Lab mount view: 4026532400'],left:'Process A · PID 1',right:'Process B · PID 420',labels:['Type','Mount handle'],states:[[['mnt','4026531841'],['mnt','4026532400']],[['mnt','4026531841'],['mnt','4026532400']],[['mnt','4026531841'],['mnt','4026532400']]]},
 '1-2':{caps:['Read host mount link','Read lab mount link','Same type; distinct namespace IDs'],header:'Compare mnt handles',left:'/proc/1/ns/mnt',right:'/proc/420/ns/mnt',labels:['Type','ID'],states:[[['mnt','4026531841'],['—','—']],[['mnt','4026531841'],['mnt','4026532400']],[['mnt','4026531841'],['mnt','4026532400']]]},
 '6-1':{caps:['Host hostname is host-demo','Create private UTS and IPC namespaces','Only private hostname becomes ns-lab'],left:'Host UTS',right:'Private UTS / IPC',labels:['Hostname','IPC scope'],states:[[['host-demo','original'],['—','—']],[['host-demo','original'],['host-demo','private']],[['host-demo','original'],['ns-lab','private']]]},
 '6-2':{caps:['Private hostname is ns-lab','Private System V queue list is empty','Exit; host hostname remains host-demo'],left:'Original view',right:'Private view',labels:['Hostname','SysV queues'],states:[[['host-demo','not inspected'],['ns-lab','not checked']],[['host-demo','not inspected'],['ns-lab','none']],[['host-demo','not inspected'],['exited','released']]]},
 '7-1':{caps:['Caller UID outside is 1000','Map only caller into private user namespace','Inside UID 0 maps to outside UID 1000'],header:'User ID mapping',left:'Outside identity',right:'Inside identity',labels:['UID','Privilege scope'],states:[[['1000','ordinary user'],['—','—']],[['1000','ordinary user'],['0','mapped user']],[['1000','ordinary user'],['0','private scope']]]},
 '8-2':{caps:['Host shell uses original UTS view','nsenter selects target 420 UTS only','Child reads ns-lab; host remains host-demo'],header:'Only UTS is joined',left:'Calling shell',right:'Invoked hostname',labels:['Hostname','Scope'],states:[[['host-demo','original'],['—','not started']],[['host-demo','original'],['ns-lab','target UTS']],[['host-demo','original'],['ns-lab','command result']]]},
};
const ev={
 '2-1':{caps:['procfs exposes visible namespace handles','lsns filters to mount type and PID 420','One visible mount namespace in this result'],title:'Inspect inventory',lines:['lsns -t mnt','-p 420'],rows:[['PID','420'],['Namespace','4026532400'],['Type / command','mnt · bash']]},
 '2-2':{caps:['Choose lab process PID 420','Read the mount namespace symbolic link','Handle is mnt:[4026532400]'],title:'Namespace link',lines:['/proc/420/ns/mnt','readlink'],rows:[['Process','420'],['Resource type','mnt'],['Link target','mnt:[4026532400]']]},
 '7-2':{caps:['Read the three-column uid_map','Inside 0 maps to outside 1000','Length 1 means only one UID is mapped'],title:'UID map file',lines:['/proc/self/uid_map','0    1000    1'],rows:[['Inside start','0'],['Parent start','1000'],['Range length','1']]},
 '8-1':{caps:['Verify target PID 420 is bash','Filter the target inventory to UTS','Verified handle: 4026532411'],title:'Verified target',lines:['ps -p 420','lsns -t uts -p 420'],rows:[['PID','420'],['Command','bash'],['UTS ID','4026532411']]},
 '9-1':{caps:['One process can belong to many types','Inspect the mount namespace','Inspect the separate UTS namespace'],title:'One kernel',lines:['PID 420 · bash','lsns -p 420'],rows:[['Mount view','4026532400'],['UTS view','4026532411'],['Resource scope','distinct types']]},
 '9-2':{caps:['Inspect PID 420 separately from its views','Read unified cgroup membership','Namespace IDs do not specify a budget'],title:'Cgroup membership',lines:['/proc/420/cgroup','0::/lab/lesson'],rows:[['PID','420'],['Cgroup path','/lab/lesson'],['CPU or memory policy','not shown']]},
};
export function namespacesScene(part,k){
 const id=part?.scene?.match(/^namespaces-(\d+-\d+)$/)?.[1];if(!id)return null;
 if(compare[id])return comparison(part,k,compare[id]);
 if(ev[id])return evidence(part,k,ev[id]);
 if(id==='3-1'||id==='3-2')return pid(part,k,id==='3-2');
 if(id==='4-1'||id==='4-2')return mounts(part,k,id==='4-2');
 if(id==='5-1'||id==='5-2'||id==='5-3')return network(part,k,Number(id.slice(-1))-1);
 return null;
}
