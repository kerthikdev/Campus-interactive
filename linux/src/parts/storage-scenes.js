// Domain-specific, learner-controlled visual models for packages and storage.
// The diagrams are schematic training views. They never operate on real disks.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24374a',paper='#fffaf0',green='#a9e6c9',blue='#9ccaff',gold='#ffdf94',red='#ffb4a9';
const period=4600;
const duration=15000;
const phaseAt=t=>Math.min(2,Math.floor(t/period));
function mark(k,item,i,title,what){
 k.info(item,title,what);
 (item.g??item).dataset.explorePhase=String(i);
}
function board(k,part,kind){
 const D=draw(k), palette=kind==='packages'?['#f7e8cd','#e2cb9e','#e3cbb0','#b99d71']:['#e0eee8','#acd0be','#9ebda9','#749d89'];
 const w=D.world(palette[0],palette[1],palette.slice(2),154);
 D.R(w,-308,-207,616,51,ink,12);
 D.X(w,0,-174,part.label,'xl');
 const cap=D.cap();
 const labels=part.visual.slice(1,4).map(x=>String(x).split('|').join(' → '));
 const chips=labels.map((name,i)=>{
  const g=D.g(w,(i-1)*202,135);
  const bg=D.R(g.g,-94,-15,188,30,paper,8);
  D.X(g.g,-77,5,String(i+1),'head',ink);
  D.X(g.g,8,5,name.length>19?name.slice(0,17)+'…':name,name.length>15?'sm':'head',ink);
  mark(k,g,i,name,part.key);return bg;
 });
 return {D,w,cap,labels,finish(render){
  return [duration,t=>{
   const i=phaseAt(t);
   chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));
   render(i,t);
   tell(cap,t,labels.map((label,n)=>[n*period,label]));
   k.look=0;
  },duration*.82];
 }};
}
function layers(k,part,kind){
 const b=board(k,part,kind),{D,w}=b;
 // Each row is a distinct layer; status and allocation change independently.
 const levels=kind==='lvm'?['Physical volume (PV)','Volume group (VG)','Logical volume (LV)']:part.scene.startsWith('filesystems-6-')?['RAM budget','tmpfs filesystem','Path access']:['Block device','Filesystem layer','Path access'];
 const rowY=[-104,-34,36];
 const rows=levels.map((label,i)=>{
  const g=D.g(w,0,rowY[i]);
  const bg=D.R(g.g,-254,-29,508,58,paper,11);
  D.X(g.g,-230,5,label,'head',ink,'start');
  const cells=Array.from({length:10},(_,n)=>D.R(g.g,-45+n*25,-14,21,28,'steel',3));
  mark(k,g,i,label,part.key);
  return {bg,cells};
 });
 const status=D.pill(w,0,93,'Training model',{size:'head',tone:ink,colour:paper});
 const scene=part.scene;
 const lvm=kind==='lvm';
 const isGrow=/lvm-5-2|lvm-7-2|filesystems-14/.test(scene);
 const isAlloc=/lvm-4-1|lvm-7-1/.test(scene);
 const isPV=/lvm-2-2|lvm-3-1/.test(scene);
 const noMount=/filesystems-8|filesystems-13|filesystems-15-1/.test(scene);
 const mounted=/filesystems-6|filesystems-11|filesystems-12|filesystems-15/.test(scene);
 const isUnmount=/filesystems-6-2|filesystems-12-2/.test(scene);
 const busy=/filesystems-12-1/.test(scene);
 const fmt=/filesystems-8-2|filesystems-15-1/.test(scene);
 const growth=[5,5,7];
 const layerCount=(row,phase)=>{
  if(lvm){
   if(scene==='lvm-2-2')return row===0&&phase===2?10:0;
   if(scene==='lvm-3-1')return row===0||row===1&&phase===2?10:0;
   if(scene==='lvm-7-1')return row===0||row===1&&phase>0?10:row===2&&phase===2?5:0;
   if(row<2)return 10;
   if(isGrow)return growth[phase];
   if(isAlloc)return phase===2?5:0;
   return 5;
  }
  if(row===0)return 10;
  if(row===1){if(scene==='filesystems-1-1')return phase>0?10:0;if(scene==='filesystems-6-1')return phase>0?10:0;if(scene==='filesystems-6-2'&&phase===2)return 0;return fmt&&phase<2?0:isGrow?[6,6,9][phase]:10;}
  if(noMount)return 0;
  if(isUnmount)return phase===2?0:10;
  if(scene==='filesystems-1-1'||scene==='filesystems-6-1'||/filesystems-11-1|filesystems-15-2/.test(scene))return phase===2?10:0;
  if(mounted)return 10;
  return 10;
 };
 const token=D.ball(w,7,'teal');
 return b.finish((phase,t)=>{
  rows.forEach(({bg,cells},row)=>{
   D.paint(bg,row===phase?gold:paper);
   const count=layerCount(row,phase);
   cells.forEach((cell,n)=>D.paint(cell,n<count?(scene==='filesystems-13-2'&&row===1&&phase<2?'red':row===0?'steel':row===1?'blue':'teal'):'#e4e8e7'));
  });
  const y=rowY[phase];token.move(246,y);
  status.set(busy&&phase===2?'Unmount refused · still mounted':b.labels[phase]);
  if(isGrow&&lvm)status.set('LV '+growth[phase]+' GiB · illustration');
  if(noMount&&scene==='filesystems-13-2')status.set(phase===2?'Offline throughout · clean check':'Offline · inspect and repair');
  else if(scene==='filesystems-6-2'&&phase===2)status.set('tmpfs released · RAM reclaimed');
  else if(isUnmount&&phase===2)status.set('Unmounted · on-disk data preserved');
  else if(isGrow&&!lvm)status.set('Symbolic filesystem capacity');
  else if(isMountOrNo(noMount,fmt,phase))status.set('Not mounted');
 });
}
function isMountOrNo(noMount,fmt,phase){return noMount&&(!fmt||phase<2)}
function diskMap(k,part){
 const b=board(k,part,'disks'),{D,w}=b;
 const g=D.g(w,0,-40);
 D.R(g.g,-254,-70,508,160,'steel',16);
 D.R(g.g,-240,-52,480,112,ink,9);
 D.O(g.g,-217,-29,5,green);
 D.X(g.g,-204,-25,'/dev/sdb · 20 GiB spare','head',paper,'start');
 D.R(g.g,-221,-5,442,38,paper,6);
 const used=D.R(g.g,-221,-5,0,38,'blue',6);
 const boundary=D.L(g.g,'M0 -5V33',ink,2);
 const label=D.X(g.g,0,53,'','head',paper);
 mark(k,g,2,'Virtual disk layout','Only the disposable spare device is illustrated. The original system disk is not changed.');
 const system=D.pill(w,0,74,'System disk preserved',{size:'head',tone:'#37685e',colour:paper});
 const scene=part.scene;
 const modes={
  'disks-4-2':['raw','GPT metadata','GPT metadata'],
  'disks-5-1':['raw','draft','raw'],
  'disks-5-2':['draft','draft','committed'],
  'disks-6-1':['raw','GPT metadata','GPT metadata'],
  'disks-6-2':['GPT metadata','draft','committed'],
  'disks-9-2':['raw','GPT metadata','committed'],
 };
 return b.finish((phase,t)=>{
  const mode=modes[scene]?.[phase]??'raw';
  const old=phase?modes[scene]?.[phase-1]:'raw', pct=['draft','committed'].includes(mode)?.5:0, prev=['draft','committed'].includes(old)?.5:0;
  const q=ramp(t,phase*period,phase*period+900), n=442*(prev+(pct-prev)*q);
  used.setAttribute('width',n.toFixed(1));D.paint(used,mode==='draft'?gold:blue);
  used.style.stroke=mode==='draft'?'#9b6b20':'none';used.style.strokeDasharray=mode==='draft'?'5 4':'';
  k.vis(boundary,n>5?1:0);
  label.set(mode==='raw'?'No written partition':mode==='draft'?'Draft 10 GiB · not written':mode==='committed'?'Committed 10 GiB partition':'GPT created · no partition');
  D.paint(system.r,'#37685e');
 });
}
function packages(k,part){
 const b=board(k,part,'packages'),{D,w}=b;
 const scene=part.scene;
 const indexOnly=scene==='refresh';
 const hold=scene==='hold'||scene==='unhold';
 const blocked=scene==='warning';
 const retire=['remove','purge','retire','unused','finish'].includes(scene);
 const title=hold?'Upgrade policy':indexOnly?'Metadata refresh':retire?'Packages and user data':'Repository to local system';
 const sceneTitle=D.pill(w,0,-125,title,{size:'head',tone:ink,colour:paper});
 const cols=[-192,0,192].map((x,i)=>{
  const g=D.g(w,x,-25);
  D.R(g.g,-72,-64,144,130,'steel',12);
  D.R(g.g,-64,-55,128,112,paper,7);
  const shelf=D.L(g.g,'M-57 2H57',ink,3);
  const boxes=Array.from({length:4},(_,j)=>{const c=D.g(g.g,-26+(j%2)*52,-27+Math.floor(j/2)*53);
   D.P(c.g,'M-19-12L0-22L19-12V12L0 22L-19 12Z','amber');
   D.L(c.g,'M-19-12L0 0L19-12M0 0V22',ink,2);
   return c;
  });
  const text=D.pill(g.g,0,80,b.labels[i],{size:b.labels[i].length>15?'head':'lg',tone:paper,colour:ink});
  mark(k,g,i,b.labels[i],part.key);
  return {boxes,text};
 });
 const crate=D.g(w,0,65);
 D.P(crate.g,'M-15-10L0-18L15-10V10L0 18L-15 10Z','amber');
 D.L(crate.g,'M-15-10L0 0L15-10M0 0V18',ink,2);
 const lock=D.g(w,192,56);D.R(lock.g,-15,-7,30,22,'gold',4);D.L(lock.g,'M-7 -7v-9q7 -10 14 0v9',ink,4);D.O(lock.g,0,4,3,'dark');
 const note=D.pill(w,0,99,'Virtual package transaction',{size:'head',tone:ink,colour:paper});
 return b.finish((i,t)=>{
  const progress=ramp(t,period-1200,period+500)+ramp(t,2*period-1200,2*period+500);
  crate.move(-192+192*(blocked?Math.min(1,progress):progress),68);
  k.vis(crate,hold||indexOnly?0:1);
  k.vis(lock,hold&&(scene==='hold'?i===2:i<2)?1:0);
  cols.forEach(({boxes,text},n)=>{
   D.paint(text.r,n===i?gold:paper);
   boxes.forEach((box,j)=>k.vis(box,blocked&&n===2?.25:retire&&n===2&&i===2&&j<3?.18:indexOnly&&n===2?1:n<=i?1:.35));
  });
  note.set(blocked?'Signature check failed · no install':indexOnly?'Index changes; installed files unchanged':hold?(i===0?'Current package policy':i===1?'Changing policy':'Policy updated; no install'):retire?'Independent user data is not package-owned':'Illustrated packages move through the plan');
 });
}
function snapshot(k,part){
 const b=board(k,part,'lvm'),{D,w}=b;
 const rows=[-66,29].map((y,i)=>{
  D.X(w,-250,y-22,i?'Snapshot copy-on-write':'Origin LV','head',ink,'start');
  const cells=Array.from({length:8},(_,n)=>D.R(w,-250+n*63,y-10,57,39,'blue',5));
  return cells;
 });
 const arrow=D.L(w,'M-93 -21V13l-8-8m8 8l8-8',ink,3);
 const note=D.pill(w,0,99,'Symbolic extents · not measured capacity',{size:'head',tone:ink,colour:paper});
 return b.finish((i,t)=>{
  rows[0].forEach((r,n)=>D.paint(r,n===2&&i>0?'amber':'blue'));
  rows[1].forEach((r,n)=>D.paint(r,n===2&&i>0?'teal':'#cfe2e2'));
  k.vis(arrow,i>0?1:0);
  note.set(i===0?'Origin and snapshot share original blocks':i===1?'Before overwriting, save the old block':'Snapshot retains old content; origin changes');
 });
}
export function specializedStorageScene(topic,part,k){
 const id=part.scene;
 if(topic==='disks'&&['disks-4-2','disks-5-1','disks-5-2','disks-6-1','disks-6-2','disks-9-2'].includes(id))return diskMap(k,part);
 if(topic==='lvm'&&id==='lvm-6-2')return snapshot(k,part);
 if(topic==='lvm'&&['lvm-1-2','lvm-2-2','lvm-3-1','lvm-4-1','lvm-4-2','lvm-5-1','lvm-5-2','lvm-7-1','lvm-7-2'].includes(id))return layers(k,part,'lvm');
 if(topic==='filesystems'&&['filesystems-1-1','filesystems-6-1','filesystems-6-2','filesystems-8-2','filesystems-11-1','filesystems-12-1','filesystems-12-2','filesystems-13-2','filesystems-14-1','filesystems-14-2','filesystems-15-1','filesystems-15-2'].includes(id))return layers(k,part,'filesystems');
 if(topic==='packages'&&['metadata','warning','refresh','upgrade','install','hold','unhold','remove','purge','unused','apply','retire','pip','npm'].includes(id))return packages(k,part);
 return null;
}
