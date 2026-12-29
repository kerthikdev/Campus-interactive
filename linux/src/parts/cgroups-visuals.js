// Symbolic cgroup v2 diagrams. No host processes or cgroup interfaces are modified.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24364e', paper='#fffaf0', gold='#ffe0a0', mint='#a6e4ca', muted='#d4e0e7', red='#ffb8ad';
const beats=[0,4600,9400], duration=15000;
const descriptions={
 '1-1':['Host resources can be accounted for by groups.','Web processes share their group resource policy.','Worker processes may have a different group policy.'],
 '1-2':['cpu is advertised by cgroup.controllers; availability does not configure a quota.','memory is an available controller for accounting and limits.','pids is available for limiting task creation.'],
 '2-1':['Inspect the interface mount before choosing v1 or v2 files.','findmnt reports the filesystem type at /sys/fs/cgroup.','cgroup2 identifies the unified v2 hierarchy.'],
 '2-2':['Only the authorized /sys/fs/cgroup/lab parent is delegated.','cgroup.subtree_control enables cpu for children.','memory and the other listed controllers are also enabled for children.'],
 '3-1':['Create only inside the delegated parent.','An existing group retains its membership.','The lesson child is empty until the verified PID is assigned.'],
 '3-2':['Verify lab PID 420 is sleep before assignment.','Writing the PID to the permitted cgroup.procs moves the process.','Reading the destination file verifies the membership.'],
 '4-1':['Weight 100 is a relative default among siblings.','Weight 200 has twice the relative weight of 100.','With comparable runnable workloads competing, the ratio matters; no fixed cores are reserved.'],
 '4-2':['max 100000 means no group bandwidth quota.','50000 100000 permits 50,000 microseconds per 100,000-microsecond period.','The budget is half of one CPU on average, even without contention.'],
 '5-1':['Current memory usage is 64 MiB.','memory.high 96 MiB may force reclaim and throttle workloads above it.','memory.max 128 MiB is the hard boundary, not the high threshold.'],
 '5-2':['The high event counter is 3; pressure has occurred.','Reclaim may help reduce usage; high does not directly trigger OOM.','If max cannot be satisfied, cgroup OOM is possible; here oom_kill is zero.'],
 '6-1':['Workload I/O reaches a block device.','lsblk identifies vda and vda1 separately.','The intended disk is vda, device ID 252:0, not the mount path.'],
 '6-2':['io.max applies to block device 252:0.','rbps 1048576 limits reads to 1 MiB per second.','riops 100 limits reads to 100 operations per second; writes are uncapped in the fixture.'],
 '7-1':['The controller counts six kernel tasks, including threads.','pids.max 16 is the hierarchy task ceiling.','Ten additional tasks fit this local ceiling if no ancestor has a tighter limit.'],
 '7-2':['A request to create another kernel task reaches the controller.','If a limit would be exceeded, the kernel rejects creation.','pids.events max=2 records prior rejected creation attempts, not current count.'],
 '8-1':['lesson.slice organizes units under systemd management.','The service has its own cgroup under the slice.','A scope can track externally created processes.'],
 '8-2':['Use systemctl for systemd-owned units.','Set CPUWeight=200 at runtime, not persistent configuration.','Read the property to verify the worker group uses weight 200.'],
 '9-1':['systemd-cgls displays the resource group tree.','The worker service is inside lesson.slice.','PID 420 sleep is a member; the tree is not a CPU rate.'],
 '9-2':['First cumulative usage for lesson-worker.service is 200,000 microseconds.','Second cumulative sample from the same managed service is 350,000 microseconds.','Subtract to get 150,000 microseconds = 150 milliseconds over the interval.'],
 '10-1':['PID 420 can be examined along different isolation dimensions.','The PID namespace controls which process identifiers are visible.','The cgroup path identifies the resource policy group, independent of namespace visibility.'],
 '10-2':['Read the quota value from cpu.max: 50,000 microseconds.','The period is 100,000 microseconds.','The ratio means half of one CPU on average, not a namespace feature.'],
};
function base(part,k,key){
 const D=draw(k),w=D.world('#e6f1ed','#bddbd0',['#9dbdb1','#709b8b'],155),cap=D.cap();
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
function proc(D,w,x,y,label=''){
 const g=D.g(w,x,y);D.O(g.g,0,-10,11,'skin');D.R(g.g,-16,4,32,22,'teal',7);if(label)D.X(g.g,0,44,label,'sm',ink);return g;
}
function ticket(D,w,s,tone='amber'){
 const g=D.g(w);D.R(g.g,-41,-13,82,26,tone,5);const t=D.X(g.g,0,5,s,'head',ink);return {g,t,move:(x,y)=>g.move(x,y)};
}
function doc(D,w,x,y,title,lines,width=190){
 const g=D.g(w,x,y);D.R(g.g,-width/2,-58,width,116,'steel',6);D.R(g.g,-width/2+7,-51,width-14,102,paper,5);
 D.X(g.g,0,-28,title,'lg',ink);const fields=lines.map((s,j)=>D.X(g.g,0,-3+j*20,s,'head',ink));return {g,fields};
}
function group(D,w,x,y,title,detail,count){
 const g=D.g(w,x,y),box=D.R(g.g,-127,-48,254,110,'navy',9);
 D.X(g.g,0,-24,title,'lg');D.X(g.g,0,-2,detail,'sm');
 Array.from({length:count},(_,j)=>proc(D,g.g,(j-(count-1)/2)*43,23));
 return {g,box};
}
function tree(b,key){
 const {D,w,k,status}=b;
 const cfg={
 '1-1':['Host resources','web','web tasks','worker','worker tasks',3,2],
 '2-2':['/lab · delegated','CPU child','controller enabled','Memory child','controller enabled',2,2],
 '3-1':['/lab · delegated','Existing child','existing tasks','lesson','empty child',2,0],
 '8-1':['lesson.slice','lesson-worker.service','service processes','other.scope','external processes',2,2],
 '9-1':['lesson.slice','lesson-worker.service','PID 420 · sleep','Other units','not measured',1,0],
 }[key];
 const parent=D.pill(w,0,-116,cfg[0],{size:'lg',tone:paper,colour:ink});
 D.L(w,'M0 -98v12h-168v27M0 -86h168v27',ink,4);
 const a=group(D,w,-168,-4,cfg[1],cfg[2],cfg[5]),z=group(D,w,168,-4,cfg[3],cfg[4],cfg[6]);
 const tag=ticket(D,w,key==='3-1'?'mkdir':'group');
 return b.finish((i,p)=>{
  D.paint(parent.r,i===0?gold:paper);D.paint(a.box,i===1?'blue':'navy');D.paint(z.box,i===2?'teal':'navy');
  k.vis(tag.g,i>0?1:0);tag.move(i===1?-40-100*p:40+100*p,-75);
  status.set({
   '1-1':['Resource policies apply to groups','Web workload gets its own policy','Worker workload gets a separate policy'],
   '2-2':['Authorized parent: /sys/fs/cgroup/lab','CPU enabled for child cgroups','Memory also enabled for children'],
   '3-1':['Create under delegated parent only','Existing child stays intact','New lesson group is empty'],
   '8-1':['Slice organizes systemd units','Service has its own resource group','Scope tracks external processes'],
   '9-1':['Read membership tree','Worker service under lesson.slice','PID 420 sleep · not a rate'],
  }[key][i]);
 });
}
function controllers(b){
 const {D,w,k,status}=b;
 const header=doc(D,w,-202,-53,'cgroup.controllers',['cpuset cpu io','memory hugetlb pids'],212);
 const names=['cpu','memory','pids'],icons=names.map((s,j)=>{
  const g=D.g(w,82+j*93,-51),r=D.R(g.g,-40,-57,80,113,'steel',7);
  if(j===0){D.R(g.g,-23,-29,46,44,'amber',5);for(let x=-16;x<=16;x+=16)D.L(g.g,`M${x} -33v-7M${x} 20v7`,ink,4);}
  if(j===1)for(let y=-30;y<15;y+=14)D.R(g.g,-23,y,46,10,'green',3);
  if(j===2)for(let x=-18;x<=18;x+=18)D.O(g.g,x,-8,8,'teal');
  D.X(g.g,0,41,s,'head',ink);return r;
 });
 return b.finish((i,p)=>{icons.forEach((r,j)=>D.paint(r,j===i?mint:muted));status.set(['cpu advertised · no configured quota implied','memory advertised · no cap implied','pids advertised · no task limit implied'][i]);});
}
function version(b){
 const {D,w,k,status}=b;
 const host=D.g(w,-220,-54);D.R(host.g,-75,-63,150,112,'navy',9);D.R(host.g,-63,-52,126,82,ink,5);D.L(host.g,'M-40-33l12 12 -12 12M-17-10h42',mint,4);D.L(host.g,'M0 49v10M-35 59h70',ink,5);D.X(host.g,0,79,'Linux host','lg',ink);
 const mount=doc(D,w,0,-54,'findmnt -T',['/sys/fs/cgroup','FSTYPE'],197);
 const tree=D.g(w,224,-55);D.R(tree.g,-79,-64,158,122,'steel',8);D.X(tree.g,0,-43,'cgroup2','lg',ink);D.L(tree.g,'M0 -28v13h-43v15M0 -15h43v15',ink,3);
 D.R(tree.g,-62,0,38,30,'blue',5);D.R(tree.g,24,0,38,30,'teal',5);D.X(tree.g,0,45,'Unified v2','head',ink);
 arrow(D,w,-142,-54,-99,-54);arrow(D,w,100,-54,144,-54);
 const q=ticket(D,w,'inspect');
 return b.finish((i,p)=>{k.vis(q.g,i>0?1:0);q.move(i===1?-142+43*p:100+44*p,-130);mount.fields[1].set(i===2?'FSTYPE: cgroup2':'FSTYPE: inspect');status.set(['Check hierarchy before selecting interface files','findmnt identifies the mount type','Unified cgroup v2: use v2 files'][i]);});
}
function assign(b){
 const {D,w,k,status}=b;
 const src=group(D,w,-194,-43,'Existing group','verified sleep process',0);
 const file=doc(D,w,0,-52,'cgroup.procs',['write PID','420'],154);
 const dst=group(D,w,194,-43,'lesson','destination group',0);
 // Narrow the two group containers to keep lanes separate; draw actual moving process above.
 src.g.move(-209,-43,.8);dst.g.move(209,-43,.8);
 const move=proc(D,w,-209,-106,'420');
 const write=ticket(D,w,'420');arrow(D,w,-108,-43,-79,-43);arrow(D,w,79,-43,108,-43);
 return b.finish((i,p)=>{move.move(i===0?-209:i===1?-209+418*p:209,-142);k.vis(write.g,i===1?1:0);write.move(-76+152*p,-8);file.fields[0].set(i===2?'read members':'write PID');file.fields[1].set('420');D.paint(dst.box,i===2?'teal':'navy');status.set(['Verify PID 420 is the lab workload','Move through delegated cgroup.procs','Read back destination membership: 420'][i]);});
}
function weight(b){
 const {D,w,k,status}=b;
 const cpu=D.g(w,0,-115);D.R(cpu.g,-69,-24,138,48,'navy',8);D.X(cpu.g,0,5,'CPU time','lg');
 const bars=[-164,164].map((x,j)=>{const g=D.g(w,x,-16);D.R(g.g,-132,-48,264,96,paper,8);D.X(g.g,0,-27,j?'Worker B':'Worker A','lg',ink);D.R(g.g,-108,-12,216,22,'steel',5);const r=D.R(g.g,-108,-12,108,22,'teal',5);const t=D.X(g.g,0,36,j?'weight 200':'weight 100','head',ink);return {g,r,t};});
 D.L(w,'M0 -90v15h-164v11M0 -75h164v11',ink,3);
 return b.finish((i,p)=>{bars[0].r.setAttribute('width',i===2?72:108);bars[1].r.setAttribute('width',i===2?144:108);D.paint(bars[0].r,i===0?gold:'teal');D.paint(bars[1].r,i===1?gold:'teal');status.set(['Weight 100 is a relative preference','Weight 200 is twice weight 100','Contention: illustrative 1:2 share, not fixed CPUs'][i]);});
}
function quota(b,recap){
 const {D,w,k,status}=b;
 const row=D.g(w,0,-97);D.R(row.g,-288,-40,576,80,paper,9);
 const cells=Array.from({length:10},(_,j)=>D.R(row.g,-270+j*54,-18,48,38,'steel',4));D.X(row.g,-270,-23,'0','sm',ink);D.X(row.g,252,-23,'100000 µs','sm',ink,'end');
 const x=D.pill(w,0,-32,'',{size:'lg',tone:paper,colour:ink});
 const a=D.pill(w,-153,28,'Quota 50000',{size:'head',tone:paper,colour:ink}),z=D.pill(w,153,28,'Period 100000',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{const cap=recap||i>0;cells.forEach((r,j)=>D.paint(r,cap?(j<5?'teal':'steel'):'teal'));x.set(cap?'50,000 / 100,000 µs':'max / 100,000 µs');D.paint(a.r,i===0?gold:paper);D.paint(z.r,i===1?gold:paper);status.set(recap?['Read quota: 50000 µs','Read period: 100000 µs','Ratio = half one CPU on average'][i]:['max: no configured group bandwidth cap','Budget 50,000 µs per 100,000 µs','Half-CPU average even without contention'][i]);});
}
function memory(b,events){
 const {D,w,k,status}=b;
 const bar=D.g(w,-121,-50);D.R(bar.g,-55,-91,110,182,paper,8);
 const blocks=Array.from({length:8},(_,j)=>D.R(bar.g,-39,66-j*20,78,16,'steel',4));
 const hi=D.L(w,'M-173 -88H-45','#cc9535',4),max=D.L(w,'M-173 -128H-45','#cb5b4f',4);
 D.X(w,-221,-83,'96 MiB','head',ink);D.X(w,-221,-123,'128 MiB','head',ink);D.X(w,-121,64,'','head',ink);
 const info=doc(D,w,151,-50,events?'memory.events':'Memory boundaries',events?['high 3 · max 0','oom 0','oom_kill 0']:['Current 64 MiB','High 96 MiB','Max 128 MiB'],214);
 const signal=ticket(D,w,events?'reclaim':'limit');
 return b.finish((i,p)=>{
  blocks.forEach((r,j)=>D.paint(r,j<4?'teal':events&&i===1&&j<6?'amber':'steel'));
  k.vis(hi,i>=1||events?1:.4);k.vis(max,i===2||events?1:.4);k.vis(signal.g,i===1?1:0);signal.move(-22+50*p,-122);
  if(events)info.fields[2].set('oom_kill 0');
  status.set(events?['High events: 3 · no max events','Reclaim and throttling can help','OOM possible at max; sample kills 0'][i]:['Current = 64 MiB','High = 96 MiB: pressure boundary','Max = 128 MiB: hard limit'][i]);
 });
}
function io(b,policy){
 const {D,w,k,status}=b;
 const host=group(D,w,-208,-47,'Workload','read requests',2);host.g.move(-208,-47,.82);
 const drive=D.g(w,0,-50);D.R(drive.g,-72,-65,144,130,'steel',8);D.O(drive.g,-5,-15,44,paper);D.O(drive.g,-5,-15,9,'navy');D.L(drive.g,'M45 29L19-6',ink,6);D.X(drive.g,0,48,'vda · 252:0','head',ink);
 const out=doc(D,w,222,-50,policy?'io.max':'Device ID',policy?['rbps 1048576','riops 100','writes: max']:['vda 252:0','vda1 252:1'],192);
 arrow(D,w,-101,-50,-73,-50);arrow(D,w,73,-50,125,-50);
 const data=ticket(D,w,policy?'read I/O':'lookup');
 return b.finish((i,p)=>{k.vis(data.g,i>0?1:0);data.move(i===1?-101+28*p:73+52*p,-132);status.set(policy?['Limit applies to device 252:0','Read bandwidth: 1 MiB/s','Read IOPS: 100 · writes uncapped'][i]:['Workload issues block I/O','lsblk identifies disk and partition','Use device major:minor 252:0'][i]);});
}
function pids(b,rejected){
 const {D,w,k,status}=b;
 const grid=D.g(w,-106,-49);D.R(grid.g,-206,-94,412,188,'navy',10);
 const cells=Array.from({length:16},(_,j)=>{const x=-172+j%8*49,y=-41+Math.floor(j/8)*62,r=D.R(grid.g,x-19,y-19,38,38,'steel',5);D.O(grid.g,x,y,9,'dark');return r;});
 const docu=doc(D,w,215,-49,rejected?'pids.events':'pids control',rejected?['max 2','prior rejects']:['current 6','max 16','headroom 10'],184);
 const newTask=proc(D,w,-100,-135);
 return b.finish((i,p)=>{cells.forEach((r,j)=>D.paint(r,rejected&&i>=1?'amber':j<6?'teal':muted));k.vis(newTask,rejected&&i===0?1:0);newTask.move(-190+124*p,-127);
  status.set(rejected?['New task requested (symbolic)','Would exceed limit: creation refused','Counter max=2: past rejections'][i]:['Six tasks, including threads','Local ceiling sixteen','Local headroom ten · ancestors may limit'][i]);});
}
function managed(b){
 const {D,w,k,status}=b;
 const a=doc(D,w,-219,-51,'systemctl',['set-property','--runtime'],186),mid=doc(D,w,0,-51,'CPUWeight',['runtime setting','100 → 200'],183),z=group(D,w,220,-51,'lesson-worker','service cgroup',2);z.g.move(220,-51,.82);
 arrow(D,w,-124,-51,-94,-51);arrow(D,w,94,-51,114,-51);
 const tok=ticket(D,w,'weight');
 return b.finish((i,p)=>{k.vis(tok.g,i>0?1:0);tok.move(i===1?-124+30*p:94+20*p,-130);mid.fields[1].set(i>=1?'CPUWeight=200':'CPUWeight=100');D.paint(z.box,i===2?'teal':'navy');status.set(['Use owning manager, systemd','Set runtime CPUWeight=200','Verify property; not persisted across reboot'][i]);});
}
function delta(b){
 const {D,w,k,status}=b;
 const graph=D.g(w,-25,-48);D.R(graph.g,-277,-93,554,181,paper,8);D.L(graph.g,'M-236 61H245M-236 61V-71',ink,3);
 const bars=[-126,117].map((x,j)=>{const h=j?113:64,r=D.R(graph.g,x-51,61-h,102,h,j?'teal':'blue',5);D.X(graph.g,x,78,j?'Later':'Start','head',ink);return r;});
 D.X(w,0,58,'lesson-worker.service / cpu.stat','head',ink); const val=D.pill(w,-151,-132,'200 ms',{size:'head',tone:paper,colour:ink}),later=D.pill(w,92,-132,'350 ms',{size:'head',tone:paper,colour:ink});
 const tag=D.pill(w,264,8,'Δ 150ms',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{k.vis(bars[1],i>=1?1:0);k.vis(later,i>=1?1:0);k.vis(tag,i===2?1:0);D.paint(val.r,i===0?gold:paper);D.paint(later.r,i===1?gold:paper);D.paint(tag.r,i===2?mint:paper);status.set(['Cumulative usage: 200,000 µs','Cumulative usage: 350,000 µs','350,000 − 200,000 = 150 ms'][i]);});
}
function views(b){
 const {D,w,k,status}=b;
 const person=proc(D,w,0,-119,'PID 420');
 D.L(w,'M0 -77v10h-167v14M0 -67h167v14',ink,3);
 const left=D.g(w,-168,3);D.R(left.g,-135,-49,270,98,'navy',10);D.X(left.g,0,-28,'PID namespace','lg');[-57,0,57].forEach((x,j)=>{D.O(left.g,x,15,16,j===1?'teal':'steel');D.X(left.g,x,20,String(j+1),'head',ink);});
 const right=D.g(w,168,3);D.R(right.g,-135,-49,270,98,'navy',10);D.X(right.g,0,-28,'Cgroup /lab/lesson','lg');D.R(right.g,-105,-6,210,27,'steel',5);D.R(right.g,-105,-6,100,27,'teal',5);D.X(right.g,0,40,'CPU budget','head');
 return b.finish((i,p)=>{k.vis(left,i===2?.48:1);k.vis(right,i===1?.48:1);status.set(['One process, independent mechanisms','Namespaces isolate visible identifiers','Cgroups control resource consumption'][i]);});
}
export function cgroupsScene(part,k){
 const key=part.scene.match(/^cgroups-(\d+-\d)$/)?.[1];if(!descriptions[key])return null;
 const b=base(part,k,key);
 switch(key){
 case '1-1':case '2-2':case '3-1':case '8-1':case '9-1':return tree(b,key);
 case '1-2':return controllers(b);
 case '2-1':return version(b);
 case '3-2':return assign(b);
 case '4-1':return weight(b);
 case '4-2':return quota(b,false);
 case '5-1':return memory(b,false);
 case '5-2':return memory(b,true);
 case '6-1':return io(b,false);
 case '6-2':return io(b,true);
 case '7-1':return pids(b,false);
 case '7-2':return pids(b,true);
 case '8-2':return managed(b);
 case '9-2':return delta(b);
 case '10-1':return views(b);
 case '10-2':return quota(b,true);
 default:return null;
 }
}
