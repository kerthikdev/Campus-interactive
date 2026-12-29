// Kernel Management diagrams: fictional kernel state and read-only evidence.
// No animation reads the host's kernel, loads a module, or changes a sysctl.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',gold='#ffdf94',blue='#9ccaff',rose='#ffb4a9',muted='#aab9c2';
const teal='#398d81',pale='#dce4e5',amber='#ac7637';
const START=[0,4600,9400],DURATION=15000;
const phase=t=>t<START[1]?0:t<START[2]?1:2;
const within=(t,i)=>ramp(t,START[i]+160,START[i]+1450);
function label(D,g,x,y,text,size='head',color=ink,anchor='middle'){return D.X(g.g??g,x,y,text,size,color,anchor);}
function board(part,k,captions){
 const D=draw(k),w=D.world('#e2edf0','#b5ccd8',['#a1bdc8','#7694a3'],160);
 D.R(w,-308,-208,616,50,ink,12);D.X(w,0,-176,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>String(v).split('|').join(' → '));
 const chips=labels.map((name,i)=>{
  const g=D.g(w,(i-1)*205,143),bg=D.R(g.g,-99,-17,198,34,paper,8);
  label(D,g,-82,5,String(i+1));
  const short=name.length>23?name.slice(0,21)+'…':name;
  label(D,g,8,5,short,short.length>16?'sm':'head');
  k.info(g,name,captions[i]+'. '+part.key);g.g.dataset.explorePhase=String(i);
  return bg;
 });
 const cap=D.cap();
 return {D,w,k,finish(fn){return [DURATION,t=>{
  const i=phase(t);chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));
  fn(i,t);tell(cap,t,captions.map((s,n)=>[START[n],s]));k.look=0;
 },DURATION*.82];}};
}
function panel(D,w,x,y,width,height,title){
 const g=D.g(w,x,y),bg=D.R(g.g,-width/2,-height/2,width,height,paper,10);
 D.R(g.g,-width/2+6,-height/2+6,width-12,26,ink,6);
 label(D,g,0,-height/2+24,title,'head',paper);
 return {g,bg};
}
function note(D,w,x,y,text,tone=paper){return D.pill(w,x,y,text,{size:'head',tone,colour:ink});}
function arrow(D,g,x1,y1,x2,y2,color=ink,width=3,dash=''){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,x=x2-9*ux,y=y2-9*uy;
 return D.L(g.g??g,'M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x+5*uy)+' '+(y-5*ux)+'L'+x2+' '+y2+'L'+(x-5*uy)+' '+(y+5*ux),color,width,dash);
}
function chip(D,parent,x,y,color='blue',size=1){
 const g=D.g(parent.g??parent,x,y);
 for(const i of [-24,-8,8,24])D.L(g.g,'M'+i+' -36v-8M'+i+' 36v8M-36 '+i+'h-8M36 '+i+'h8',ink,4);
 const body=D.R(g.g,-36,-36,72,72,color,7);
 D.R(g.g,-22,-22,44,44,'dark',5);D.O(g.g,0,0,10,'steel');g.move(x,y,size);
 return {g,body};
}
function moduleBox(D,parent,x,y,title,width=130){
 const g=D.g(parent.g??parent,x,y),r=D.R(g.g,-width/2,-20,width,40,blue,6);
 D.R(g.g,-width/2+7,-8,11,16,'steel',3);
 label(D,g,8,5,title,'head');return {g,r};
}
function file(D,g,x,y,title,width=135,height=86){
 const p=D.paper(g.g??g,width,height,'white',2);p.move(x,y);label(D,p,0,height/2-9,title,title.length>17?'sm':'head');return p;
}
function disk(D,g,x,y){
 const p=D.g(g.g??g,x,y);D.R(p.g,-40,-27,80,54,'steel',7);
 D.O(p.g,-9,0,19,'white');D.O(p.g,-9,0,6,'dark');D.L(p.g,'M8 3l18 12-7 8',ink,4);D.O(p.g,29,-16,4,mint);return p;
}
function check(D,g,x,y,color=teal){return D.L(g.g??g,'M'+(x-8)+' '+y+'l5 5 10 -11',color,4);}

function running(part,k){
 const b=board(part,k,['Applications request kernel services','Kernel mediates operations and resources','Drivers communicate with the device']);
 const {D,w}=b;
 const app=panel(D,w,-211,-30,175,163,'User space');
 const term=D.term(app.g.g,-73,-30,146,2,'');term.set(0,'$ uname -r');term.set(1,'request');
 const kernel=panel(D,w,0,-30,210,163,'Kernel space');
 const cp=chip(D,kernel.g,0,-1,'blue',.88);
 label(D,kernel.g,0,58,'System call boundary','sm');
 const dev=panel(D,w,211,-30,175,163,'Hardware');
 disk(D,dev.g,0,0);label(D,dev.g,0,44,'Illustrative device','sm');
 const a=arrow(D,w,-121,-29,-107,-29,muted),c=arrow(D,w,106,-29,122,-29,muted),dot=D.ball(w,8,'teal');
 const info=note(D,w,0,91,'uname reports identity; device path is illustrative');
 return b.finish((i,t)=>{
  D.paint(app.bg,i===0?gold:paper);D.paint(kernel.bg,i===1?mint:paper);D.paint(dev.bg,i===2?gold:paper);
  D.paint(cp.body,i>0?'teal':'blue');a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  dot.move(i===1?-121+14*within(t,1):106+16*within(t,2),-29);k.vis(dot,i>0?1-within(t,i):0);
  info.set(i===0?'An app calls a kernel interface':i===1?'Running release: 6.8.0-45-generic':'Kernel drivers serve devices as needed');
 });
}
function features(part,k){
 const b=board(part,k,['Linux includes a running core','Built-in code is part of the image','lsmod reports currently loaded modules']);
 const {D,w}=b;
 const core=panel(D,w,-126,-37,335,165,'Running kernel image');
 const cpu=chip(D,core.g,-94,-6,'blue',.78);
 const builtIn=D.R(core.g.g,-28,-36,173,58,'steel',6);
 label(D,core.g,59,-11,'Built-in code','head');label(D,core.g,59,8,'Part of image','sm');
 const modules=panel(D,w,194,-37,206,165,'Loaded modules');
 const ext=moduleBox(D,modules.g,0,-17,'ext4 · refs 1',159),overlay=moduleBox(D,modules.g,0,35,'overlay · refs 0',159);
 const a=arrow(D,w,42,-37,90,-37,muted,4,'5 4'),dot=D.ball(w,8,'teal');
 const info=note(D,w,0,84,'Modules can be loaded separately from core');
 return b.finish((i,t)=>{
  D.paint(core.bg,i<2?gold:paper);D.paint(cpu.body,'blue');
  D.paint(builtIn,i===1?mint:'steel');D.paint(modules.bg,i===2?gold:paper);
  D.paint(ext.r,i===2?mint:blue);D.paint(overlay.r,i===2?mint:blue);
  a.style.stroke=i===2?teal:muted;dot.move(42+48*within(t,2),-37);k.vis(dot,i===2?1-within(t,2):0);
  info.set(i===0?'Running core and drivers':i===1?'Built-in features need no separate module entry':'ext4 has 1 reference; overlay has 0');
 });
}
function release(part,k){
 const b=board(part,k,['Inspect the terminal’s running host','uname -r queries the running kernel','The running release can differ from installed files']);
 const {D,w}=b;
 const term=D.term(w,-297,-105,308,5,'Identity check');
 const listCommand=part.term.find(line=>line.startsWith('$ ls /boot/vmlinuz'))??'$ ls /boot/vmlinuz*';
 const active=panel(D,w,161,-57,258,111,'Running kernel');
 const cp=chip(D,active.g,-85,13,'teal',.55);label(D,active.g,27,11,'6.8.0-45-generic','head');
 const installed=panel(D,w,161,55,258,83,'Installed boot images');
 const f=file(D,installed.g,-89,9,'vmlinuz',56,42);
 label(D,installed.g,30,5,'6.8.0-45-generic','sm');
 label(D,installed.g,30,24,'6.8.0-50-generic','sm');
 const q=arrow(D,w,13,-55,30,-55,muted),dot=D.ball(w,8,'teal');
 const info=note(D,w,0,111,'Running release is not a list of all installed images');
 return b.finish((i,t)=>{
  term.set(0,i>0?'$ uname -r':'$');term.set(1,i>0?'6.8.0-45-generic':'',mint);
  term.set(2,i===2?listCommand:'');term.set(3,i===2?'/boot/vmlinuz-6.8.0-45-generic':'',paper);term.set(4,i===2?'/boot/vmlinuz-6.8.0-50-generic':'',paper);
  D.paint(active.bg,i>0?mint:paper);D.paint(installed.bg,i===2?gold:paper);
  q.style.stroke=i>0?teal:muted;dot.move(13+17*within(t,1),-55);k.vis(dot,i===1?1-within(t,1):0);
  info.set(i===0?'Read active identity before diagnosis':i===1?'Query release of the running image':'6.8.0-50 installed; 6.8.0-45 still running');
 });
}
function architecture(part,k){
 const b=board(part,k,['Release identifies the running build','Machine field describes architecture','Linux is the kernel family here']);
 const {D,w}=b;
 const core=panel(D,w,-207,-26,177,186,'Running identity');
 const cpu=chip(D,core.g,0,-4,'blue',.94);label(D,core.g,0,61,'Virtual kernel','head');
 const rows=[['Release','6.8.0-45-generic'],['Machine','x86_64'],['Kernel','Linux']].map(([name,value],j)=>{
  const y=-105+j*58,g=D.g(w,99,y),r=D.R(g.g,-187,-13,374,47,paper,8);
  label(D,g,-121,15,name,'head');const val=label(D,g,62,15,value,'lg');return {r,val};
 });
 const a=arrow(D,w,-117,-26,-91,-26,muted),dot=D.ball(w,8,'teal');
 const info=note(D,w,0,102,'Keep the release and machine fields separate');
 return b.finish((i,t)=>{
  rows.forEach(({r,val},n)=>{D.paint(r,n===i?gold:paper);k.vis(val,n<=i?1:0);});
  dot.move(-117+26*within(t,i),-26);k.vis(dot,i>0?1-within(t,i):0);
  D.paint(core.bg,i===0?gold:paper);a.style.stroke=i>0?teal:muted;
  info.set(i===0?'uname -r reports release':i===1?'uname -m reports x86_64':'uname -rm reports release and machine');
 });
}
function liveList(part,k){
 const b=board(part,k,['lsmod shows currently loaded ext4 and overlay','Size describes the loaded module footprint','overlay has Used by 0 in this practice host']);
 const {D,w}=b;
 const cols=['Loaded module','Size (bytes)','Used by'],xs=[-175,58,243];
 cols.forEach((v,i)=>label(D,w,xs[i],-114,v,'head'));
 const data=[['ext4',1024000,1],['overlay',204800,0]];
 const rows=data.map(([name,sz,refs],n)=>{
  const y=-71+n*77,g=D.g(w,0,y),bg=D.R(g.g,-282,-24,564,63,paper,9);
  const mod=moduleBox(D,g.g,xs[0],6,name,140);
  const track=D.R(g.g,-72,-7,190,29,pale,4);
  const fill=D.R(g.g,-72,-7,0,29,blue,4);
  const size=label(D,g,150,12,String(sz),'sm');
  const ref=D.O(g.g,xs[2],6,19,'steel'),number=label(D,g,xs[2],12,String(refs),'lg');
  return {bg,mod,fill,size,ref,number,sz};
 });
 const inf=note(D,w,0,99,'Built-in features need not appear in lsmod');
 return b.finish((i,t)=>{
  rows.forEach(({bg,mod,fill,size,ref,number,sz},n)=>{
   D.paint(bg,i===0&&n===1?gold:paper);D.paint(mod.r,i===0?'blue':pale);
   fill.setAttribute('width',(i>0?190*sz/1024000*within(t,1):0).toFixed(1));k.vis(size,i>0?1:0);
   D.paint(ref,i===2?(n===0?gold:mint):'steel');k.vis(number,i===2?1:0);
  });
  inf.set(i===0?'Two currently loaded modules in this excerpt':i===1?'Size is not a reference count':'ext4 busy: 1 reference; overlay: 0');
 });
}
function metadata(part,k){
 const b=board(part,k,['Installed module file has metadata','modinfo reads the installed file','License GPL; Overlay filesystem description']);
 const {D,w}=b;
 const diskPanel=panel(D,w,-206,-31,186,174,'Installed file');
 disk(D,diskPanel.g,0,-12);label(D,diskPanel.g,0,44,'overlay.ko','head');
 const term=D.term(w,-107,-108,406,6,'Selected metadata');
 const a=arrow(D,w,-112,-31,-108,-31,muted),dot=D.ball(w,8,'teal');
 const msg=note(D,w,0,100,'File metadata does not prove a module is loaded');
 return b.finish((i,t)=>{
  D.paint(diskPanel.bg,i===0?gold:paper);
  term.set(0,i>0?'$ modinfo overlay':'$');
  term.set(1,i===2?'license: GPL':'',mint);term.set(2,i===2?'description: Overlay filesystem':'',mint);
  term.set(3,i===2?'$ modinfo -F filename overlay':'');term.set(4,i===2?'/lib/modules/6.8.0-45-generic':'',paper);term.set(5,i===2?'/kernel/fs/overlayfs/overlay.ko':'',paper);
  a.style.stroke=i>0?teal:muted;dot.move(-112+4*within(t,1),-31);k.vis(dot,i===1?1-within(t,1):0);
  msg.set(i===0?'Installed files persist independent of load state':i===1?'Read installed module metadata':'Use lsmod separately to inspect loaded state');
 });
}
function plan(part,k){
 const b=board(part,k,['modprobe reads installed metadata','--show-depends prepares an insertion plan','Sample plan includes overlay.ko only']);
 const {D,w}=b;
 const input=panel(D,w,-210,-30,179,169,'modprobe');
 const doc=file(D,input.g,0,-8,'Metadata',108,80);label(D,input.g,0,51,'Dependency data','sm');
 const planner=panel(D,w,0,-30,208,169,'Plan only');
 D.R(planner.g.g,-82,-20,164,42,'dark',6);
 label(D,planner.g,0,-5,'--show-depends','head',mint);label(D,planner.g,0,13,'overlay','head',paper);
 const scan=D.R(planner.g.g,-82,27,4,5,teal,2);
 const output=panel(D,w,212,-30,178,169,'One plan entry');
 const mod=moduleBox(D,output.g,0,-8,'overlay.ko',146);
 label(D,output.g,0,49,'insmod path','sm');
 const a=arrow(D,w,-120,-30,-105,-30,muted),c=arrow(D,w,105,-30,122,-30,muted),dot=D.ball(w,8,'teal');
 const msg=note(D,w,0,100,'Preview only; no module insertion occurs');
 return b.finish((i,t)=>{
  D.paint(input.bg,i===0?gold:paper);D.paint(planner.bg,i===1?gold:paper);D.paint(output.bg,i===2?mint:paper);
  scan.setAttribute('x',(-82+159*within(t,1)).toFixed(1));k.vis(scan,i===1?1:0);
  D.paint(mod.r,i===2?mint:pale);k.vis(mod.g,i===2?1:.3);
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  dot.move(i===1?-120+15*within(t,1):105+17*within(t,2),-30);k.vis(dot,i?1-within(t,i):0);
  msg.set(i===0?'Installed metadata guides dependency resolution':i===1?'Build an insertion plan, not actual state':'One overlay file listed in this plan');
 });
}
function cycle(part,k){
 const b=board(part,k,['overlay is loaded and has zero references','Remove unused overlay; ext4 remains loaded','Load overlay again and verify lsmod']);
 const {D,w}=b;
 const storage=panel(D,w,-197,-34,200,176,'Installed file on disk');
 disk(D,storage.g,0,-17);
 const permanent=moduleBox(D,storage.g,0,37,'overlay.ko',151);
 const live=panel(D,w,139,-34,318,176,'Running kernel module slots');
 const ext=moduleBox(D,live.g,0,-22,'ext4 · 1 ref · busy',245);
 const slot=D.R(live.g.g,-123,11,246,43,pale,7);
 const overlay=moduleBox(D,live.g,0,33,'overlay · 0 refs',245);
 const empty=label(D,live.g,0,40,'Overlay slot empty','head');
 const a=arrow(D,w,-96,-34,-21,-34,teal),dot=D.ball(w,8,'teal');
 const msg=note(D,w,0,97,'Virtual example; disk file is not removed');
 return b.finish((i,t)=>{
  D.paint(storage.bg,paper);D.paint(permanent.r,mint);D.paint(ext.r,mint);
  D.paint(live.bg,i===1?gold:paper);D.paint(slot,pale);
  k.vis(overlay.g,i===1?0:i===2?within(t,2):1);k.vis(empty,i===1?1:0);
  dot.move(i===1?-21-75*within(t,1):-96+75*within(t,2),-34);k.vis(dot,i===2?1-within(t,2):0);
  a.style.stroke=i===2?teal:muted;
  msg.set(i===0?'Overlay has 0 refs; ext4 remains busy':i===1?'Overlay disappears from live list only':'Overlay returns to runtime; verify list');
 });
}
function dial(D,w,x,y,value){
 const g=D.g(w,x,y);
 D.R(g.g,-98,-46,196,101,'dark',10);
 label(D,g,0,-24,'vm.swappiness','head',paper);
 D.R(g.g,-80,-8,160,15,pale,7);
 const knob=D.O(g.g,-80+160*value/200,-.5,8,gold);
 label(D,g,-80,26,'0','sm',paper);label(D,g,80,26,'200','sm',paper);
 const txt=label(D,g,0,43,String(value),'lg',mint);
 return {g,knob,txt,set(n){knob.setAttribute('cx',(-80+160*n/200).toFixed(1));txt.set(String(Math.round(n)));}};
}
function readSetting(part,k){
 const b=board(part,k,['procfs exposes virtual kernel settings','sysctl reads vm.swappiness','Current illustrative value is 60']);
 const {D,w}=b;
 const proc=panel(D,w,-208,-32,182,176,'procfs');
 const f=file(D,proc.g,0,-10,'/proc/sys/vm',139,77);label(D,proc.g,0,48,'Kernel interface','sm');
 const term=D.term(w,-110,-111,410,3,'Runtime query');
 const d=dial(D,w,117,48,60);
 const a=arrow(D,w,-116,-32,-110,-32,muted),dot=D.ball(w,7,'teal');
 const msg=note(D,w,-185,92,'Relative preference');
 return b.finish((i,t)=>{
  D.paint(proc.bg,i===0?gold:paper);term.set(0,i>0?'$ sysctl vm.swappiness':'$');term.set(1,i===2?'vm.swappiness = 60':'',mint);term.set(2,'');
  d.set(60);k.vis(d.g,i===2?1:0);
  a.style.stroke=i>0?teal:muted;dot.move(-116+6*within(t,1),-32);k.vis(dot,i===1?1-within(t,1):0);
  msg.set(i===2?'Not a RAM percentage':'Inspect runtime only');
 });
}
function tune(part,k){
 const b=board(part,k,['Record original swappiness: 60','Set and verify runtime value 30','Restore the original runtime value 60']);
 const {D,w}=b;
 const runtime=panel(D,w,-131,-35,316,181,'Running kernel');
 const d=dial(D,runtime.g.g,0,-5,60);
 const verify=label(D,runtime.g,0,64,'','head');
 const persist=panel(D,w,196,-35,208,181,'Persistent configuration');
 const config=file(D,persist.g,0,-12,'99-lab.conf',123,70);
 label(D,persist.g,0,39,'Saved value: 60','head');label(D,persist.g,0,62,'Not written','sm');
 const dot=D.ball(w,8,'teal'),blocked=D.L(w,'M29 -35H92',muted,3,'6 5');
 const info=note(D,w,0,104,'Runtime-only experiment; persistent settings unchanged');
 return b.finish((i,t)=>{
  const n=i===0?60:i===1?60-30*within(t,1):30+30*within(t,2);
  d.set(n);verify.set(i===0?'Baseline: 60':i===1?'Verify: 30':'Restored: 60');
  D.paint(runtime.bg,i===1?gold:mint);D.paint(persist.bg,paper);
  dot.move(29+63*within(t,i),-35);k.vis(dot,0);blocked.style.stroke=muted;
  info.set(i===0?'Capture original value for rollback':i===1?'sysctl -w affects runtime only':'Return to 60; no persist operation');
 });
}
function identity(part,k){
 const b=board(part,k,['Read running release: 6.8.0-45-generic','Reported machine architecture: x86_64','Review selected overlay module metadata']);
 const {D,w}=b;
 const checks=[['Release','6.8.0-45-generic'],['Machine','x86_64'],['Module metadata','overlay · GPL']].map(([name,val],n)=>{
  const y=-106+n*65,g=D.g(w,0,y),bg=D.R(g.g,-282,-15,564,52,paper,9);
  label(D,g,-190,16,name,'head');const txt=label(D,g,45,16,val,'lg');
  const tick=check(D,g,247,10);return {bg,txt,tick};
 });
 const info=note(D,w,0,102,'These checks inform compatibility, not prove it');
 return b.finish((i,t)=>{
  checks.forEach(({bg,txt,tick},n)=>{D.paint(bg,n===i?gold:n<i?mint:paper);k.vis(txt,n<=i?1:0);k.vis(tick,n<=i?within(t,n):0);});
  info.set(i===0?'uname identifies the active release':i===1?'Check architecture with release':'Read metadata separately from runtime identity');
 });
}
function health(part,k){
 const b=board(part,k,['Inspect live loaded modules','Read current vm.swappiness setting','Record evidence before planning any change']);
 const {D,w}=b;
 const live=panel(D,w,-207,-29,180,177,'Loaded modules');
 const ext=moduleBox(D,live.g,0,-20,'ext4 · refs 1',150),overlay=moduleBox(D,live.g,0,29,'overlay · refs 0',150);
 const runtime=panel(D,w,2,-29,210,177,'Runtime setting');
 const d=dial(D,runtime.g.g,0,-2,60);
 const record=panel(D,w,212,-29,180,177,'Evidence summary');
 const recs=['ext4 1 · overlay 0','swappiness = 60'].map((s,n)=>{
  const yy=-28+n*47,r=D.R(record.g.g,-76,yy-7,152,36,pale,5),t=label(D,record.g,0,yy+15,s,'sm');
  return {r,t};
 });
 const a=arrow(D,w,-115,-29,-104,-29,muted),c=arrow(D,w,108,-29,120,-29,muted);
 const p=D.ball(w,7,'teal'),info=note(D,w,0,101,'Current evidence, no changes made');
 return b.finish((i,t)=>{
  D.paint(live.bg,i===0?gold:paper);D.paint(runtime.bg,i===1?gold:paper);D.paint(record.bg,i===2?mint:paper);
  D.paint(ext.r,i===0?mint:blue);D.paint(overlay.r,i===0?mint:blue);k.vis(d.g,i>0?1:0);
  recs.forEach(({r,t})=>{D.paint(r,i===2?mint:pale);k.vis(t,i===2?1:0);});
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  p.move(i===1?-115+11*within(t,1):108+12*within(t,2),-29);k.vis(p,i>0?1-within(t,i):0);
  info.set(i===0?'Record module names and reference counts':i===1?'Runtime reclaim preference is 60':'Measure workload before recommending tuning');
 });
}
const scenes={
 'kernel-1-1':running,'kernel-1-2':features,'kernel-2-1':release,'kernel-2-2':architecture,
 'kernel-3-1':liveList,'kernel-3-2':metadata,'kernel-4-1':plan,'kernel-4-2':cycle,
 'kernel-5-1':readSetting,'kernel-5-2':tune,'kernel-6-1':identity,'kernel-6-2':health,
};
export function kernelScene(part,k){const render=scenes[part?.scene];return render?render(part,k):null;}
