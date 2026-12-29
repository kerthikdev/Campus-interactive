// Symbolic boot process: no host firmware, bootloader, disk or service changes.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24364e', paper='#fffaf0', gold='#ffe0a0', mint='#a6e4ca', muted='#d4e0e7', red='#ffb8ad';
const beats=[0,4600,9400], duration=15000;
const descriptions={
 '1-1':['Power begins firmware initialization.','Firmware initializes hardware and selects a boot entry.','The loader starts Linux; the running command line is later evidence.'],
 '1-2':['Linux starts and prepares its early userspace.','A real root filesystem must be located and mounted.','The main userspace manager systemd runs as PID 1.'],
 '2-1':['Firmware chooses the active boot mechanism.','Legacy BIOS uses disk boot code.','UEFI loads an EFI application; EFI sysfs is evidence of this mode.'],
 '2-2':['BootCurrent identifies the EFI entry used in this boot.','The entry names an EFI System Partition.','Firmware launches the EFI application specified by its path.'],
 '3-1':['GRUB presents installed kernel choices.','uname reports the running release rather than a menu default.','An older installed kernel may remain a fallback choice.'],
 '3-2':['Read configuration inputs such as GRUB_TIMEOUT.','A distribution-specific generator combines settings and scripts.','grub.cfg is generated configuration, not the running kernel.'],
 '4-1':['A bootloader loads kernel and initramfs images.','The kernel starts in memory and establishes early userspace.','Initramfs contains tools and drivers to reach real root.'],
 '4-2':['Storage drivers and early tools locate the root device.','The real root is mounted; findmnt shows its source and type.','Switch to the real root and start its userspace system manager.'],
 '5-1':['The default target link specifies a future normal boot.','systemd schedules dependency jobs, possibly concurrently.','Graphical target commonly builds on multi-user services.'],
 '5-2':['The configured default is graphical.target.','set-default changes the link, not the current session.','The future default is multi-user.target; running units stay active.'],
 '6-1':['Recovery modes provide maintenance environments.','Rescue starts more basic services than emergency.','Emergency may leave root read-only; inspect before repair.'],
 '6-2':['The running manager reports failed units.','A failed data.mount may block a dependent unit.','Inspect mount dependency, source and journal before planning repair.'],
 '7-1':['Firmware and loader successfully handed off to Linux.','uname identifies the currently running release.','PID 1 confirms userspace was reached, not every service was healthy.'],
 '7-2':['Read the normal intended boot target.','Inspect dependency evidence instead of assuming a kernel fault.','backup.mount is the specific failure to investigate.'],
};
function base(part,k,key){
 const D=draw(k),w=D.world('#e3edf8','#bccfe5',['#9bafbd','#71899e'],155),cap=D.cap();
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
function node(D,w,x,y,title,detail,type){
 const g=D.g(w,x,y);let fill;
 if(type==='chip'){
  fill=D.R(g.g,-49,-43,98,86,'navy',7);D.R(g.g,-32,-27,64,54,'amber',5);
  for(let j=-26;j<=26;j+=13){D.L(g.g,`M${j} -43v-8M${j} 43v8M-49 ${j}h-8M49 ${j}h8`,ink,4);}
  D.X(g.g,0,5,'CPU','head',ink);
 }else if(type==='disk'){
  fill=D.R(g.g,-57,-43,114,86,'steel',8);D.O(g.g,-7,-3,32,paper);D.O(g.g,-7,-3,7,'navy');D.L(g.g,'M38 19L11 4',ink,6);
 }else if(type==='screen'){
  fill=D.R(g.g,-63,-47,126,83,'navy',9);D.R(g.g,-52,-36,104,61,ink,4);D.L(g.g,'M-28-18l12 10 -12 10M-6 2h31',mint,4);D.L(g.g,'M0 37v9M-34 46h68',ink,5);
 }else if(type==='power'){
  fill=D.O(g.g,0,-3,47,'steel');D.L(g.g,'M0 -35v33M-17 -20a27 27 0 1 0 34 0',ink,6);
 }else if(type==='ram'){
  fill=D.R(g.g,-64,-31,128,62,'green',7);for(let j=0;j<4;j++){D.R(g.g,-52+j*27,-20,20,30,'dark',3);D.L(g.g,`M${-43+j*27} 30v9`,'#bd9d51',7);}
 }else{
  fill=D.R(g.g,-61,-42,122,84,'navy',8);for(let j=0;j<3;j++){D.R(g.g,-48,-31+j*20,96,15,'dark',3);D.O(g.g,-38,-24+j*20,4,'teal');}
 }
 D.X(g.g,0,67,title,'lg',ink);D.X(g.g,0,84,detail,'sm',ink);
 return {g,fill};
}
function cargo(D,w,name,tone='amber'){
 const g=D.g(w);const r=D.R(g.g,-40,-13,80,26,tone,5);const t=D.X(g.g,0,5,name,'head',ink);return {g,r,t,move:(x,y)=>g.move(x,y)};
}
function doc(D,w,x,y,title,lines,width=195){
 const g=D.g(w,x,y);D.R(g.g,-width/2,-58,width,116,'steel',6);D.R(g.g,-width/2+7,-51,width-14,102,paper,5);
 D.X(g.g,0,-28,title,'lg',ink);const fields=lines.map((s,j)=>D.X(g.g,0,-3+j*20,s,'head',ink));return {g,fields};
}
function chain(b,key){
 const {D,w,k,status}=b;
 const cfg={
 '1-1':[['Power','start','power'],['Firmware','select entry','chip'],['Bootloader','launch Linux','screen']],
 '1-2':[['Linux','running kernel','chip'],['Root filesystem','mounted','disk'],['systemd','PID 1','server']],
 '4-2':[['Storage driver','find device','ram'],['/dev/vda2','ext4 root','disk'],['systemd','real userspace','server']],
 '7-1':[['Firmware','handoff OK','chip'],['Linux','6.8.0-45-generic','ram'],['systemd','PID 1','screen']],
 }[key];
 const labels={
 '1-1':['Power begins initialization','Firmware selects boot entry','Linux command line is later evidence'],
 '1-2':['Kernel starts','Real root becomes accessible','PID 1 is systemd'],
 '4-2':['Storage tools locate the device','findmnt: / on /dev/vda2 · ext4','Start manager on real root'],
 '7-1':['Firmware and loader handed off','uname: 6.8.0-45-generic','PID 1 reached · services may fail'],
 }[key];
 const units=cfg.map((x,j)=>node(D,w,(j-1)*219,-48,...x));
 arrow(D,w,-153,-48,-72,-48);arrow(D,w,72,-48,153,-48);
 const trace=cargo(D,w,'handoff'), lamps=cfg.map((_,j)=>D.O(w,(j-1)*219,-124,8,'steel'));
 return b.finish((i,p)=>{
  lamps.forEach((r,j)=>D.paint(r,j<=i?'teal':'steel'));
  k.vis(trace.g,i>0?1:0);trace.move(i===1?-152+80*p:72+81*p,-119);
  status.set(labels[i]);
 });
}
function bios(b){
 const {D,w,k,status}=b;
 node(D,w,-230,-54,'Firmware','selected mode','chip');
 const boot=node(D,w,40,-93,'','','disk'),efi=node(D,w,40,12,'','','chip');
 // Route to two different boot mechanisms, with distinct evidence at far right.
 D.L(w,'M-172 -54H-126V-93H-22M-126 -54V12H-22',ink,4);
 const a=D.pill(w,226,-93,'BIOS disk code',{size:'head',tone:paper,colour:ink});
 const z=D.pill(w,226,12,'UEFI · EFI sysfs',{size:'head',tone:paper,colour:ink});
 const pulse=cargo(D,w,'entry');
 return b.finish((i,p)=>{
  k.vis(boot.g,i===2?.4:1);k.vis(efi.g,i===1?.4:1);k.vis(a,i===1?1:.4);k.vis(z,i===2?1:.4);
  k.vis(pulse.g,i>0?1:0);pulse.move(-164+102*p,i===1?-122:-22);
  status.set(['Identify the active firmware mode','Legacy: boot code on disk','This host exposes EFI sysfs'][i]);
 });
}
function efiEntry(b){
 const {D,w,k,status}=b;
 const nv=doc(D,w,-218,-59,'NVRAM',['Boot0001','BootCurrent'],174);
 const drive=D.g(w,0,-58);D.R(drive.g,-81,-62,162,124,'steel',10);
 const esp=D.R(drive.g,-68,-47,136,45,'teal',5);D.X(drive.g,0,-22,'ESP · FAT','head',ink);
 D.R(drive.g,-68,8,136,37,'navy',5);D.X(drive.g,0,32,'Linux root','head');D.X(w,0,24,'GPT disk','lg',ink);
 const app=doc(D,w,217,-57,'EFI loader',['EFI/ubuntu/','shimx64.efi'],196);
 arrow(D,w,-129,-58,-83,-58);arrow(D,w,83,-58,116,-58);
 const file=cargo(D,w,'entry');
 return b.finish((i,p)=>{
  D.paint(esp,i>=1?mint:'teal');k.vis(file.g,i>0?1:0);file.move(i===1?-129+46*p:83+33*p,-120);
  nv.fields[1].set(i===0?'BootCurrent: 0001':'Entry points to ESP');
  status.set(['Read BootCurrent, not change it','Entry locates EFI System Partition','Firmware loads shimx64.efi'][i]);
 });
}
function grubMenu(b){
 const {D,w,k,status}=b;
 const menu=D.g(w,-86,-52);D.R(menu.g,-192,-91,384,182,'navy',10);D.R(menu.g,-178,-77,356,154,ink,5);
 D.X(menu.g,0,-51,'GRUB installed choices','lg');
 const rows=['Linux 6.8.0-45-generic','Linux 6.8.0-40-generic'].map((s,j)=>{
  const r=D.R(menu.g,-167,-36+j*49,334,40,'steel',5);D.X(menu.g,0,-11+j*49,s,'lg',ink);return r;
 });
 const running=node(D,w,222,-49,'Running Linux','uname -r','ram');
 const result=D.pill(w,222,56,'6.8.0-45',{size:'head',tone:paper,colour:ink});
 const marker=D.O(w,120,-112,8,'steel');
 return b.finish((i,p)=>{
  rows.forEach((r,j)=>D.paint(r,i===2&&j===1?gold:i>=1&&j===0?mint:'steel'));D.paint(marker,i>=1?'teal':'steel');k.vis(result,i>=1?1:0);
  status.set(['Menu offers installed images','uname identifies active release','Older image remains a candidate'][i]);
 });
}
function grubConfig(b){
 const {D,w,k,status}=b;
 const a=doc(D,w,-221,-57,'/etc/default/grub',['GRUB_TIMEOUT=5','input settings'],190);
 const g=node(D,w,0,-58,'Generator','distro specific','chip');
 const cfg=doc(D,w,220,-57,'grub.cfg',['generated','boot menu'],190);
 arrow(D,w,-124,-57,-70,-57);arrow(D,w,70,-57,124,-57);
 const piece=cargo(D,w,'settings');
 return b.finish((i,p)=>{
  k.vis(piece.g,i>0?1:0);piece.move(i===1?-124+54*p:70+54*p,-125);piece.t.set(i===2?'menu':'settings');
  cfg.fields[0].set(i===2?'Generated file':'Output file');status.set(['Inspect source settings','Generator reads inputs','Generated configuration ≠ running kernel'][i]);
 });
}
function initramfs(b){
 const {D,w,k,status}=b;
 const loader=node(D,w,-224,-49,'Bootloader','loads images','screen');
 const memory=D.g(w,0,-55);D.R(memory.g,-101,-72,202,144,'navy',8);
 const kern=D.R(memory.g,-89,-57,178,50,'steel',6),init=D.R(memory.g,-89,4,178,50,'steel',6);
 D.X(memory.g,0,-26,'kernel image','lg',ink);D.X(memory.g,0,34,'initramfs image','lg',ink);
 const root=node(D,w,224,-49,'Real root','storage device','disk');
 arrow(D,w,-156,-49,-105,-49);arrow(D,w,105,-49,156,-49);
 const payload=cargo(D,w,'images');
 return b.finish((i,p)=>{
  D.paint(kern,i>=1?mint:muted);D.paint(init,i===2?gold:muted);k.vis(payload.g,i===0||i===2?1:0);payload.move(i===0?-156+51*p:105+51*p,-131);payload.t.set(i===2?'tools':'images');
  status.set(['Load kernel and initramfs','Kernel starts in RAM','Early tools reach the root device'][i]);
 });
}
function targets(b,changed){
 const {D,w,k,status}=b;
 if(changed){
  const link=doc(D,w,-213,-58,'default.target',['configured link','future boot'],190);
  const future=doc(D,w,90,-97,'graphical.target',['current default','graphical units'],205),multi=doc(D,w,90,33,'multi-user.target',['future option','non-graphical'],205);
  const a=D.L(w,'M-115 -58H-70V-97H-15','#2d8e78',4),z=D.L(w,'M-115 -58H-70V33H-15','#2d8e78',4);
  const live=D.pill(w,244,-20,'Session stays UP',{size:'head',tone:paper,colour:ink});
  const pin=cargo(D,w,'link');
  return b.finish((i,p)=>{
   k.vis(a,i===0?1:.2);k.vis(z,i>=1?1:.2);k.vis(pin.g,i===1?1:0);pin.move(-115+100*p,-138);future.fields[0].set(i===0?'current default':'running session');multi.fields[0].set(i>=1?'future default':'future option');D.paint(live.r,mint);
   status.set(['Default: graphical.target','set-default updates future link','Current session remains active'][i]);
  });
 }
 const entry=D.pill(w,-220,-56,'default.target',{size:'head',tone:paper,colour:ink});
 const mgr=node(D,w,-34,-56,'systemd','PID 1','server');
 const items=[['multi-user.target',-104],['display manager',-38],['graphical.target',28]].map(([s,y])=>{const r=D.R(w,95,y-18,225,36,'steel',5);D.X(w,207,y+5,s,'head',ink);return r;});
 D.L(w,'M-129 -56H-106M34 -56H65V-104H95M65 -56V-38H95M65 -38V28H95',ink,3);
 const tick=cargo(D,w,'job');
 return b.finish((i,p)=>{
  D.paint(entry.r,i===0?gold:paper);items.forEach((r,j)=>D.paint(r,i===2||i===1&&j<2?mint:muted));
  k.vis(tick.g,i===1?1:0);tick.move(35+54*p,-142);status.set(['Default selects a normal boot target','Independent units can start together','Graphical target includes dependencies'][i]);
 });
}
function recovery(b){
 const {D,w,k,status}=b;
 const a=node(D,w,-235,-55,'Recovery','authorized console','screen');
 const rescue=doc(D,w,65,-91,'rescue.target',['basic services','maintenance shell'],242);
 const emer=doc(D,w,65,35,'emergency.target',['minimal units','root may be ro'],242);
 D.L(w,'M-166 -55H-91V-91H-58M-91 -55V35H-58',ink,4);
 const seal=D.pill(w,258,35,'ro',{size:'lg',tone:red,colour:ink});
 const move=cargo(D,w,'mode');
 return b.finish((i,p)=>{
  k.vis(rescue.g,i===2?.45:1);k.vis(emer.g,i===1?.45:1);k.vis(seal,i===2?1:0);k.vis(move.g,i>0?1:0);move.move(-166+100*p,i===1?-137:-17);
  status.set(['Choose authorized maintenance mode','Rescue starts basic services','Emergency root may be read-only'][i]);
 });
}
function failed(b,recap){
 const {D,w,k,status}=b;
 const unit=recap?'backup.mount':'data.mount', mgr=node(D,w,-226,-50,recap?'Default target':'systemd',recap?'multi-user.target':'PID 1','server');
 const graph=D.g(w,0,-56);
 const top=D.R(graph.g,-88,-72,176,35,'steel',5);D.X(graph.g,0,-48,'Target dependency','head',ink);
 D.L(graph.g,'M0 -36v20h-55v12M0 -16h55v12',ink,3);
 const fail=D.R(graph.g,-90,-4,180,42,'steel',5);D.X(graph.g,0,23,unit,'lg',ink);
 const state=D.pill(w,0,23,'',{size:'head',tone:paper,colour:ink});
 const plan=doc(D,w,222,-52,'Next evidence',['Unit journal','Device / mount'],188);
 arrow(D,w,-151,-50,-91,-50);arrow(D,w,91,-50,123,-50);
 const marker=cargo(D,w,'inspect');
 return b.finish((i,p)=>{
  D.paint(top,i===0?mint:muted);D.paint(fail,i>=1?red:muted);state.set(i>=1?'failed':'inspect');D.paint(state.r,i>=1?red:paper);
  k.vis(marker.g,i===2?1:0);marker.move(91+32*p,-123);status.set(recap?['Normal default: multi-user.target','Check unit dependency evidence','Investigate backup.mount specifically'][i]:['systemctl --failed identifies units','data.mount is the failed dependency','Inspect mount and journal before repair'][i]);
 });
}
export function bootScene(part,k){
 const key=part.scene.match(/^boot-(\d-\d)$/)?.[1];if(!descriptions[key])return null;
 const b=base(part,k,key);
 switch(key){
 case '1-1':case '1-2':case '4-2':case '7-1':return chain(b,key);
 case '2-1':return bios(b);
 case '2-2':return efiEntry(b);
 case '3-1':return grubMenu(b);
 case '3-2':return grubConfig(b);
 case '4-1':return initramfs(b);
 case '5-1':return targets(b,false);
 case '5-2':return targets(b,true);
 case '6-1':return recovery(b);
 case '6-2':return failed(b,false);
 case '7-2':return failed(b,true);
 default:return null;
 }
}
