// Symbolic memory and swap diagrams. No actual memory, disks, or kernel values are modified.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24364e', paper='#fffaf0', gold='#ffe0a0', mint='#a6e4ca', muted='#d4e0e7', red='#ffb8ad';
const beats=[0,4600,9400], duration=15000;
const descriptions={
 '1-1':['RAM holds anonymous pages and file-backed cache.','Reclaimable cache may be dropped or written back; available estimates usable RAM.','Anonymous pages may use active swap backing; this host has none active.'],
 '1-2':['The active swap list is distinct from allocated backing space.','A dedicated partition can have a swap signature and be activated.','A suitably backed private file can also become swap.'],
 '2-1':['vda2 is the root ext4 partition, not a training target.','vdb1 holds data ext4 and must not be initialized.','vdb2 is the exact disposable partition labeled lab-swap.'],
 '2-2':['The selected partition initially has no swap signature.','mkswap writes the signature; swapon activates the valid area.','The active list identifies /dev/vdb2, size 1G, used 0B.'],
 '3-1':['Allocate suitable backing for the private file.','Mode 0600 permits owner read and write, denying group and others.','A protected file is not necessarily initialized or active swap.'],
 '3-2':['mkswap writes the swap signature to the private file.','swapon enables a valid swap area.','The active list verifies the 128 MiB file, initially 0B used.'],
 '4-1':['The baseline is vm.swappiness=60, not a percentage of RAM.','A lower value makes swap relatively more expensive than file reclaim.','A higher value makes swap relatively cheaper; it does not set a threshold.'],
 '4-2':['Read the baseline before any experiment.','Set 30 at runtime and verify; no workload result is implied.','Restore the known baseline of 60 and verify.'],
 '5-1':['df -h reports mounted filesystem blocks.','df -i reports inode usage separately; entries may run out first.','The active 1 GiB swap partition holds 256 MiB independently of filesystem blocks.'],
 '5-2':['swapon shows the active 1 GiB partition with 256 MiB used; this is not a paging rate.','vmstat samples si and so; its first rate row averages since boot.','The second sample shows si=16 and so=32; the third is idle despite resident swapped pages.'],
 '6-1':['Prepare a new private 64 MiB file in the virtual lab.','Write the swap signature only to the intended fresh file.','Activate the area; activation is distinct from consumption.'],
 '6-2':['The active 64 MiB lab area has 0B used.','Check available memory before swapoff; here there are no used pages.','The inactive file can remain on disk but no longer appears in swapon.'],
};
function base(part,k,key){
 const D=draw(k),w=D.world('#e5f3f3','#bbdce1',['#a4c2c4','#709b9d'],155),cap=D.cap();
 D.R(w,-310,-208,620,43,ink,11);D.X(w,0,-180,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>v.replace('|',' · '));
 const stops=labels.map((label,i)=>{
  const g=D.g(w,(i-1)*207,139),bg=D.R(g.g,-99,-22,198,44,paper,9),[a,b]=label.split(' · ');
  D.O(g.g,-82,-3,9,'steel');D.X(g.g,-82,1,String(i+1),'sm',ink);
  D.X(g.g,10,b?-3:4,a,'head',ink);if(b)D.X(g.g,10,13,b,'sm',ink);
  k.info(g,label,descriptions[key][i]);g.g.dataset.explorePhase=String(i);return bg;
 });
 const status=D.pill(w,0,92,'',{size:'head',tone:ink,colour:paper});
 return {D,w,k,status,finish(f){return [duration,t=>{
  const i=t<4600?0:t<9400?1:2,p=ramp(t,beats[i]+120,beats[i]+2900);
  stops.forEach((r,j)=>D.paint(r,j===i?gold:paper));f(i,p,t);
  tell(cap,t,labels.map((v,j)=>[beats[j],v]));k.look=0;
 },12400]}};
}
function arrow(D,w,x1,y1,x2,y2,tone=ink){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),u=dx/l,v=dy/l;
 return D.L(w,`M${x1} ${y1}L${x2} ${y2}m${-9*u+5*v} ${-9*v-5*u}L${x2} ${y2}l${-9*u-5*v} ${-9*v+5*u}`,tone,3);
}
function disk(D,w,x,y,name,detail){
 const g=D.g(w,x,y),shell=D.R(g.g,-68,-45,136,90,'steel',8);
 D.O(g.g,-10,-2,33,paper);D.O(g.g,-10,-2,7,'navy');D.L(g.g,'M44 21L12 4',ink,6);
 const led=D.O(g.g,49,-29,6,'navy');D.X(g.g,0,64,name,'lg',ink);D.X(g.g,0,81,detail,'sm',ink);return {g,led,shell};
}
function page(D,w,name,tone='amber'){
 const g=D.g(w);D.R(g.g,-34,-13,68,26,tone,5);const t=D.X(g.g,0,5,name,'head',ink);return {g,t,move:(x,y)=>g.move(x,y)};
}
function memory(D,w,x,y,title='RAM pages'){
 const g=D.g(w,x,y);D.R(g.g,-134,-67,268,134,'navy',9);D.X(g.g,0,-43,title,'lg');
 const cells=Array.from({length:12},(_,j)=>D.R(g.g,-113+j%6*38,-26+Math.floor(j/6)*39,33,33,j<4?'amber':j<8?'teal':'steel',4));
 for(let j=0;j<11;j++)D.L(g.g,`M${-110+j*22} 68v8`,'#b6a35a',5);
 return {g,cells};
}
function doc(D,w,x,y,title,lines,width=192){
 const g=D.g(w,x,y);D.R(g.g,-width/2,-58,width,116,'steel',6);D.R(g.g,-width/2+7,-51,width-14,102,paper,5);
 D.X(g.g,0,-28,title,'lg',ink);const fields=lines.map((s,j)=>D.X(g.g,0,-3+j*20,s,'head',ink));return {g,fields};
}
function ram(b){
 const {D,w,k,status}=b,m=memory(D,w,-157,-47),back=disk(D,w,219,-48,'Backing store','swap inactive');
 const cache=page(D,w,'cache','teal'),anon=page(D,w,'anon');
 const recover=D.pill(w,-21,48,'Available: 5.3 GiB',{size:'head',tone:paper,colour:ink});
 arrow(D,w,-12,-47,144,-47);const blocked=D.O(w,107,-47,11,'red');D.L(w,'M101 -53L113 -41M113 -53L101 -41',ink,3);
 return b.finish((i,p)=>{
  m.cells.forEach((r,j)=>D.paint(r,j<4?'amber':j<8&&i===0?'teal':'steel'));
  k.vis(cache.g,i===1?1:0);cache.move(-101+93*p,-130);
  k.vis(anon.g,i===2?1:0);anon.move(-10+105*p,-105);
  k.vis(recover,i>=1?1:0);D.paint(back.led,'navy');
  status.set(['Anonymous pages · file cache · free RAM','Reclaim cache: available exceeds free','No active swap on this host'][i]);
 });
}
function areas(b){
 const {D,w,k,status}=b;
 const list=doc(D,w,-222,-52,'swapon --show',['Active areas','none'],184);
 const part=disk(D,w,46,-80,'','');
 const file=doc(D,w,46,34,'Swap file',['private backing','inactive'],174);
 const a=D.pill(w,232,-80,'Partition: inactive',{size:'head',tone:paper,colour:ink});
 const q=D.pill(w,232,34,'File: inactive',{size:'head',tone:paper,colour:ink});
 D.L(w,'M-128 -52H-65V-80H-25M-65 -52V34H-43',ink,3);
 const tick=page(D,w,'lookup');
 return b.finish((i,p)=>{
  k.vis(part.g,i===2?.45:1);k.vis(file.g,i===1?.45:1);D.paint(a.r,i===1?gold:paper);D.paint(q.r,i===2?gold:paper);
  k.vis(tick.g,i>0?1:0);tick.move(-125+65*p,i===1?-134:-12);
  status.set(['No activated swap areas','Partition backing does not imply activation','File backing does not imply activation'][i]);
 });
}
function partitions(b){
 const {D,w,k,status}=b;
 const root=disk(D,w,-226,-58,'vda2','ext4 root'),data=disk(D,w,0,-58,'vdb1','ext4 data'),target=disk(D,w,226,-58,'vdb2','lab-swap');
 const disks=[root,data,target],badges=disks.map((_,j)=>D.pill(w,(j-1)*226,53,j===2?'Disposable':'Protect',{size:'head',tone:j===2?mint:red,colour:ink}));
 const marker=D.g(w);D.O(marker.g,0,0,13,'amber');D.L(marker.g,'M-5 0l4 5 8-9',ink,3);
 return b.finish((i,p)=>{
  disks.forEach((d,j)=>D.paint(d.shell,j===i?gold:'steel'));marker.move((i-1)*226,-128);badges.forEach((r,j)=>D.paint(r.r,j===2?mint:red));
  status.set(['vda2: root filesystem, do not overwrite','vdb1: data filesystem, do not overwrite','Select only disposable vdb2'][i]);
 });
}
function activate(b,key){
 const {D,w,k,status}=b,partition=key==='2-2',recap=key==='6-1';
 const size=partition?'1 GiB':recap?'64 MiB':'128 MiB',name=partition?'/dev/vdb2':recap?'finalswap':'swapfile';
 const backing=partition?disk(D,w,-224,-52,name,size):doc(D,w,-224,-52,name,[size,'mode 0600'],178);
 const sig=D.g(w,0,-55);D.R(sig.g,-69,-62,138,124,'steel',8);D.R(sig.g,-55,-48,110,96,paper,5);
 const mark=D.R(sig.g,-42,-33,84,34,'steel',5);D.X(sig.g,0,-11,'SWAP','lg',ink);const text=D.X(sig.g,0,24,'','head',ink);
 const report=doc(D,w,222,-52,'Active list',[name, size],192);
 arrow(D,w,-151,-52,-74,-52);arrow(D,w,74,-52,126,-52);
 const token=page(D,w,'sign');
 return b.finish((i,p)=>{
  const signature=partition||recap?i>=1:true,active=key==='3-2'?i>=1:i===2;
  D.paint(mark,signature?gold:muted);text.set(signature?'Signature set':'Not initialized');report.fields[0].set(active?name:'No active area');report.fields[1].set(active?size+' · 0B used':'');
  k.vis(token.g,i===1||i===2?1:0);token.move(i===1?-151+77*p:74+52*p,-128);token.t.set(active?'enable':'sign');
  status.set(partition?['Unused disposable partition','Write signature, then activate','Verified: partition 1G, used 0B'][i]:recap?['New private 64 MiB backing','mkswap initializes only this file','swapon activates virtual file'][i]:['mkswap creates the signature','swapon activates the file','Verified: file 128M, used 0B'][i]);
 });
}
function privateFile(b){
 const {D,w,k,status}=b;
 const file=D.g(w,-203,-50);D.R(file.g,-75,-64,150,128,'steel',8);D.R(file.g,-61,-50,122,100,paper,5);
 D.X(file.g,0,-27,'swapfile','lg',ink);
 const chunks=Array.from({length:8},(_,j)=>D.R(file.g,-49+j%4*26,-9+Math.floor(j/4)*23,20,18,'steel',3));D.X(file.g,0,38,'128 MiB','head',ink);
 const lock=D.g(w,32,-54);D.R(lock.g,-45,-14,90,72,'amber',9);D.L(lock.g,'M-27 -14v-18a27 27 0 0 1 54 0v18',ink,8);D.O(lock.g,0,19,7,'navy');D.X(lock.g,0,78,'0600','lg',ink);
 const principals=['Owner: rw','Group: ---','Other: ---'].map((s,j)=>{const r=D.R(w,156,-107+j*46,164,36,'steel',5);D.X(w,238,-84+j*46,s,'head',ink);return r;});
 const token=page(D,w,'mode');arrow(D,w,-125,-50,-23,-50);arrow(D,w,82,-50,152,-50);
 return b.finish((i,p)=>{
  chunks.forEach((r,j)=>D.paint(r,j<=Math.floor(p*8)||i>=1?'teal':'steel'));principals.forEach((r,j)=>D.paint(r,i>=1?(j===0?mint:red):muted));k.vis(token.g,i===1?1:0);token.move(-124+100*p,-133);
  status.set(['Allocate suitable filesystem backing','chmod 600 restricts normal access','Owner read/write · not active swap yet'][i]);
 });
}
function swappiness(b,experiment){
 const {D,w,k,status}=b;
 const slide=D.g(w,0,-99);D.R(slide.g,-273,-33,546,66,paper,8);D.L(slide.g,'M-242 0H242',ink,5);
 const vals=[0,50,100,150,200];vals.forEach(v=>{const x=-242+484*v/200;D.L(slide.g,`M${x} -7v14`,ink,3);D.X(slide.g,x,25,String(v),'sm',ink);});
 const knob=D.g(slide.g);D.O(knob.g,0,0,14,'amber');const value=D.pill(w,0,-147,'',{size:'head',tone:paper,colour:ink});
 const a=doc(D,w,-168,10,experiment?'Baseline':'File cache',['reclaim','Relative cost'],202),z=doc(D,w,168,10,experiment?'Runtime sysctl':'Anonymous pages',['swap backing','Relative cost'],202);
 const cue=page(D,w,'weight');
 return b.finish((i,p)=>{
  const n=experiment?[60,30,60][i]:[60,30,120][i];
  const prior=experiment?[60,60,30][i]:[60,60,30][i];const current=prior+(n-prior)*p;knob.move(-242+484*current/200,0);value.set('vm.swappiness = '+n);
  if(experiment){a.fields[0].set('Original: 60');a.fields[1].set(i===2?'Restored':'Record it');z.fields[0].set('Current: '+n);z.fields[1].set('Read back value');}else{a.fields[0].set(i===1?'Relatively cheaper':'File-backed pages');z.fields[0].set(i===2?'Relatively cheaper':'Swap-backed pages');}
  k.vis(cue.g,!experiment&&i>0?1:0);cue.move(i===1?-41-63*p:41+63*p, -54);cue.t.set('weight');
  status.set(experiment?['Read baseline 60','Try runtime 30; verify value','Restore baseline 60'][i]:['Preference is not a RAM threshold','Lower: favor file reclaim relatively','Higher: swap becomes relatively cheaper'][i]);
 });
}
function capacity(b){
 const {D,w,k,status}=b;
 const groups=[[-221,'Filesystem blocks','40G size','18G used'],[0,'Inodes','1M total','92K used'],[221,'Swap areas','1 GiB capacity','256 MiB used']].map(([x,title,top,bottom],j)=>{
  const g=D.g(w,x,-48);D.R(g.g,-99,-83,198,158,'steel',8);D.X(g.g,0,-59,title,'lg',ink);D.X(g.g,0,-34,top,'head',ink);
  D.R(g.g,-82,-11,164,28,paper,5);const used=D.R(g.g,-82,-11,j===0?74:j===1?15:41,28,j===2?'amber':'teal',5);
  D.X(g.g,0,43,bottom,'head',ink);return {g,used};
 });
 const captions=['df -h /: blocks, not inodes','df -i /: inode counts','swapon: a separate resource'];
 return b.finish((i,p)=>{groups.forEach((g,j)=>D.paint(g.used,j===i?'amber':'teal'));const width=[74,15,41][i];groups[i].used.setAttribute('width',width*p);groups.forEach((g,j)=>{if(i!==j)g.used.setAttribute('width',[74,15,41][j]);});status.set(captions[i]);});
}
function rates(b){
 const {D,w,k,status}=b;
 const left=doc(D,w,-222,-53,'swapon --show',['/dev/vdb2 · 1G','256 MiB used','128 MiB RAM avail'],184);
 const graph=D.g(w,90,-49);D.R(graph.g,-199,-84,398,158,'navy',10);D.X(graph.g,0,-60,'vmstat 1 3','lg');
 const cells=[[-137,'Sample'],[-42,'si'],[35,'so'],[120,'Window']];cells.forEach(([x,s])=>D.X(graph.g,x,-35,s,'head'));
 const rows=Array.from({length:3},(_,j)=>{const r=D.R(graph.g,-185,-23+j*30,370,27,'steel',4);[String(j+1),j===1?'16':'0',j===1?'32':'0',j===0?'boot avg':'interval'].forEach((s,c)=>D.X(graph.g,cells[c][0],-5+j*30,s,'head',ink));return r;});
 return b.finish((i,p)=>{rows.forEach((r,j)=>D.paint(r,i===0?muted:i===1&&j===0?gold:i===2&&j>0?(j===1?gold:mint):muted));status.set(['256 MiB resident in swap, not a rate','First rate row averages since boot','Interval: si 16 · so 32, then 0 · 0'][i]);});
}
function retire(b){
 const {D,w,k,status}=b,m=memory(D,w,-162,-52,'RAM · available 5.3 GiB'),file=doc(D,w,219,-57,'finalswap',['64 MiB','0B used'],183);
 const arrowBack=arrow(D,w,128,-42,-15,-42);
 const state=D.pill(w,219,29,'',{size:'head',tone:paper,colour:ink});
 const zero=page(D,w,'0B','teal');
 return b.finish((i,p)=>{
  file.fields[0].set('64 MiB file');file.fields[1].set(i===2?'Not in active list':'0B used');state.set(i===2?'Inactive':'Active');D.paint(state.r,i===2?muted:mint);
  k.vis(arrowBack,i===1?.45:0);k.vis(zero.g,i===1?1:0);zero.move(101-106*p,-130);
  status.set(['Active area is unused','Check headroom: no pages to relocate','swapoff: backing file may remain'][i]);
 });
}
export function swapScene(part,k){
 const key=part.scene.match(/^swap-(\d-\d)$/)?.[1];if(!descriptions[key])return null;
 const b=base(part,k,key);
 switch(key){
 case '1-1':return ram(b);
 case '1-2':return areas(b);
 case '2-1':return partitions(b);
 case '2-2':case '3-2':case '6-1':return activate(b,key);
 case '3-1':return privateFile(b);
 case '4-1':return swappiness(b,false);
 case '4-2':return swappiness(b,true);
 case '5-1':return capacity(b);
 case '5-2':return rates(b);
 case '6-2':return retire(b);
 default:return null;
 }
}
