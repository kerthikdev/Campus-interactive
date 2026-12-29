// Interactive System Monitoring demonstrations use the course's fictional samples.
// No host information is read and no monitor, process, or storage operation is executed.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';

const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',gold='#ffdf94',blue='#9ccaff',rose='#ffb4a9',muted='#aab9c2';
const teal='#398d81',red='#b65045',amber='#b77b30',pale='#dce4e5';
const START=[0,4600,9400],DURATION=15000;
const phase=t=>t<START[1]?0:t<START[2]?1:2;
const within=(t,i)=>ramp(t,START[i]+160,START[i]+1450);
function label(D,g,x,y,text,size='head',colour=ink,anchor='middle'){
 return D.X(g.g??g,x,y,text,size,colour,anchor);
}
function board(part,k,captions){
 const D=draw(k),w=D.world('#e0eef0','#aecbd6',['#a0bfc7','#769ca9'],160);
 D.R(w,-308,-208,616,50,ink,12);D.X(w,0,-176,part.label,'xl');
 const labels=part.visual.slice(1,4).map(s=>String(s).split('|').join(' → '));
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
function arrow(D,g,x1,y1,x2,y2,colour=ink,width=3,dash=''){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 const x=x2-9*ux,y=y2-9*uy;
 return D.L(g.g??g,'M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x+5*uy)+' '+(y-5*ux)+'L'+x2+' '+y2+'L'+(x-5*uy)+' '+(y+5*ux),colour,width,dash);
}
function bar(D,g,x,y,w,h,value,max,colour){
 D.R(g.g??g,x,y,w,h,pale,5);
 const fill=D.R(g.g??g,x,y,0,h,colour,5);
 return {fill,set(n=value,p=1){fill.setAttribute('width',Math.max(0,Math.min(w,w*n/max*p)).toFixed(1));}};
}
function mark(D,w,x,y,text,colour=blue){
 const g=D.g(w,x,y);D.R(g.g,-22,-13,44,26,colour,6);label(D,g,0,5,text,'sm');return g;
}
function server(D,parent,x,y){
 const g=D.g(parent.g??parent,x,y);
 [-22,4].forEach(y=>{D.R(g.g,-44,y,88,23,'steel',5);D.O(g.g,-29,y+11,4,mint);D.L(g.g,'M-13 '+(y+11)+'h36',ink,3);});
 return g;
}
function diskIcon(D,parent,x,y){
 const g=D.g(parent.g??parent,x,y);
 D.R(g.g,-40,-28,80,56,'steel',8);D.O(g.g,-10,0,20,'white');D.O(g.g,-10,0,5,'dark');
 D.L(g.g,'M6 4l18 12L18 23',ink,4);D.O(g.g,27,-17,4,mint);return g;
}
function trace(D,w,points,colour=teal,width=4,dash=''){
 return D.L(w,'M'+points.map(([x,y])=>x+' '+y).join('L'),colour,width,dash);
}

// Load is an average of runnable and uninterruptible tasks, not a CPU percent.
function broadLoad(part,k){
 const b=board(part,k,['A host can have runnable and blocked work','uptime reports three load averages','Read the values as task load, not percent']);
 const {D,w}=b;
 const host=panel(D,w,-177,-27,238,197,'Fictional host');
 server(D,host.g,0,-39);
 label(D,host.g,0,4,'Two task categories','head');
 const run=mark(D,host.g.g,-51,27,'Run',mint),block=mark(D,host.g.g,51,27,'Wait',gold);
 label(D,host.g,-51,55,'Runnable','sm');label(D,host.g,51,55,'Blocked I/O','sm');
 const trend=panel(D,w,137,-27,326,197,'uptime · load average');
 const values=[.21,.34,.30],windows=['1 min','5 min','15 min'];
 const bars=values.map((v,j)=>{
  const y=-41+j*40;label(D,trend.g,-117,y+15,windows[j],'head');
  const meter=bar(D,trend.g,-72,y,170,23,v,.4,blue);
  const output=label(D,trend.g,125,y+16,v.toFixed(2),'head'); return {meter,output};
 });
 const dot=D.ball(w,7,'teal');arrow(D,w,-58,-27,-30,-27,teal);
 const info=note(D,w,0,96,'Illustrated task categories; sample load values');
 return b.finish((i,t)=>{
  D.paint(host.bg,i===0?mint:paper);D.paint(trend.bg,i>0?gold:paper);
  bars.forEach(({meter,output},n)=>{meter.set(values[n],i===0?.15:within(t,1));k.vis(output,i>0?1:0);});
  dot.move(-57+28*within(t,1),-27);k.vis(dot,i===1?1-within(t,1):0);
  info.set(i===0?'Load also includes uninterruptible tasks':i===1?'Three time windows; not three CPUs':'0.21 · 0.34 · 0.30');
 });
}

// One physical RAM bar, with a separate estimate rather than a summed fourth area.
function memoryHeadroom(part,k){
 const b=board(part,k,['Total memory is 7.7 GiB','Free, used and cache are distinct fields','Available estimates 5.3 GiB of headroom']);
 const {D,w}=b;
 const vals=[2.1,2.6,3.0],names=['Used','Buff/cache','Free'],colors=[gold,blue,mint], total=7.7;
 const width=518,x=-259;
 label(D,w,0,-112,'Physical RAM · sample 7.7 GiB','xl');
 let offset=x;
 const blocks=vals.map((v,n)=>{
  const ww=width*v/total;const r=D.R(w,offset,-81,ww,50,colors[n],4);
  const center=offset+ww/2;
  label(D,w,center,-60,names[n],'head');label(D,w,center,-42,v+' GiB','head');
  offset+=ww;return r;
 });
 label(D,w,0,6,'Available is computed separately','head');
 const meter=bar(D,w,-259,18,width,35,5.3,total,teal);
 const txt=label(D,w,0,76,'','lg');
 const msg=note(D,w,0,105,'Do not add available to the other fields');
 return b.finish((i,t)=>{
  blocks.forEach((r,n)=>D.paint(r,i===1?colors[n]:n===2&&i===2?mint:colors[n]));
  meter.set(5.3,i===2?within(t,2):0);
  txt.set(i===2?'5.3 GiB estimated available':'Estimated headroom is a separate measure');
  D.paint(msg.r,i===2?mint:paper);
 });
}
function coreCount(part,k){
 const b=board(part,k,['Available CPU scope can differ from host','nproc queries this process’s CPU scope','The sample exposes four CPUs']);
 const {D,w}=b;
 const host=panel(D,w,-168,-28,246,194,'Available CPU scope');
 const cores=[[-56,-38],[56,-38],[-56,32],[56,32]].map(([x,y],n)=>{
  const g=D.g(host.g.g,x,y),bg=D.R(g.g,-38,-24,76,49,'steel',7);
  for(const dx of [-30,0,30])D.L(g.g,'M'+dx+' -24v-6M'+dx+' 25v6',ink,2);
  label(D,g,0,6,'CPU '+(n+1),'head');return bg;
 });
 const term=D.term(w,-18,-109,304,4,'Virtual command');
 const queue=note(D,w,136,57,'Illustrative CPU lanes');
 const p=D.ball(w,8,'teal');arrow(D,w,-45,-28,-18,-28,teal);
 const msg=note(D,w,0,100,'Compare load with available processing units');
 return b.finish((i,t)=>{
  cores.forEach((r,n)=>D.paint(r,i===2?mint:i===1&&n<Math.ceil(within(t,1)*4)?gold:'steel'));
  term.set(0,i>0?'$ nproc':'$');term.set(1,i===2?'4':'',mint);term.set(2,'');term.set(3,'');
  p.move(-45+27*within(t,1),-28);k.vis(p,i===1?1-within(t,1):0);
  queue.set(i===2?'Four CPUs exposed':'Scope, not CPU utilization');
  msg.set(i===0?'Host and container scopes can differ':i===1?'Count accessible processing units':'4 available CPU units · sample');
 });
}
function windows(part,k){
 const b=board(part,k,['One minute: 0.21 tasks on average','Five minutes: 0.34','Fifteen minutes: 0.30']);
 const {D,w}=b;
 const chart=panel(D,w,0,-31,562,190,'Load average · task units');
 const x=[-163,0,163],v=[.21,.34,.30],names=['1 min','5 min','15 min'],base=47,span=93,max=.4;
 // Common zero baseline; tick shows scale rather than a CPU threshold.
 D.L(chart.g.g,'M-244 47H245M-244 -49V47',ink,2);
 label(D,chart.g,-246,60,'0','sm',ink,'end');label(D,chart.g,-246,-45,'0.4','sm',ink,'end');
 const columns=v.map((n,j)=>{
  const height=span*n/max,r=D.R(chart.g.g,x[j]-38,base,76,0,blue,5);
  const val=label(D,chart.g,x[j],base-height-10,n.toFixed(2),'lg');
  label(D,chart.g,x[j],77,names[j],'head');return {r,val,height};
 });
 const info=note(D,w,0,93,'Same host · different averaging windows');
 return b.finish((i,t)=>{
  columns.forEach(({r,val,height},n)=>{
   const f=n<=i?within(t,n):0;
   r.setAttribute('y',(base-height*f).toFixed(1));r.setAttribute('height',(height*f).toFixed(1));
   D.paint(r,n===i?gold:blue);k.vis(val,n<=i?1:0);
  });
  info.set(i===0?'Recent activity weighs most heavily':i===1?'Five-minute load is higher':'Blocked I/O may raise load too');
 });
}
function memoryFields(part,k){
 const b=board(part,k,['Free reports 3.0 GiB','Cache reports 2.6 GiB','Available estimates 5.3 GiB, not a sum']);
 const {D,w}=b;
 const values=[3.0,2.6,5.3],names=['Free','Buff/cache','Available'],colors=[mint,blue,gold];
 const rows=names.map((name,j)=>{
  const y=-101+65*j, g=D.g(w,0,y);
  const bg=D.R(g.g,-282,-22,564,48,paper,8);
  label(D,g,-215,7,name,'head');
  const meter=bar(D,g.g,-151,-13,337,30,values[j],7.7,colors[j]);
  const num=label(D,g,237,7,values[j].toFixed(1)+' GiB','head');
  return {bg,meter,num};
 });
 const info=note(D,w,0,98,'Available includes estimates of reclaimable memory');
 return b.finish((i,t)=>{
  rows.forEach(({bg,meter,num},n)=>{
   D.paint(bg,n===i?gold:paper);meter.set(values[n],n<=i?within(t,n):0);k.vis(num,n<=i?1:0);
  });
  info.set(i===0?'Free = currently unused':i===1?'Cache may be partially reclaimed':'Do not add free + cache + available');
 });
}
function swapSample(part,k){
 const b=board(part,k,['RAM and swap capacity are stock values','First vmstat report averages since boot','Later interval: si = 0 and so = 0']);
 const {D,w}=b;
 const ram=panel(D,w,-189,-40,208,155,'RAM');
 const cells=Array.from({length:6},(_,n)=>D.R(ram.g.g,-76+(n%3)*52,-27+Math.floor(n/3)*34,45,28,n<4?blue:mint,5));
 label(D,ram.g,0,61,'Symbolic pages','sm');
 const swap=panel(D,w,189,-40,208,155,'Swap backing');
 const disk=diskIcon(D,swap.g,0,0);label(D,swap.g,0,56,'No sampled transfer','sm');
 const out=arrow(D,w,-76,-65,79,-65,muted,3,'7 5'),input=arrow(D,w,79,-17,-76,-17,muted,3,'7 5');
 const outRate=label(D,w,0,-78,'so = 0','head'),inRate=label(D,w,0,-30,'si = 0','head');
 const scan=D.R(w,-80,-99,4,117,teal,2);
 const note1=note(D,w,0,82,'No reported movement in this sample');
 return b.finish((i,t)=>{
  scan.setAttribute('x',(-76+150*within(t,i)).toFixed(1));k.vis(scan,i>0?1-within(t,i):0);
  k.vis(outRate,i>0?1:0);k.vis(inRate,i>0?1:0);
  out.style.stroke=muted;input.style.stroke=muted;
  note1.set(i===0?'Usage and traffic are different':i===1?'First row: boot-time rate average':'Later interval: zero reported traffic');
 });
}
function vmQueue(part,k){
 const b=board(part,k,['r: one runnable task in each row','b: later snapshots have 3 then 2 blocked','wa: later interval shows 43% then 37%']);
 const {D,w}=b;
 const title=note(D,w,0,-121,'vmstat 1 3 · reported sample');
 const cols=['Report','r','b','wa'];
 const xs=[-192,-62,72,214];
 cols.forEach((v,j)=>label(D,w,xs[j],-94,v,'head'));
 const data=[['1 · boot',1,0,0],['2 · interval',1,3,43],['3 · interval',1,2,37]];
 const rows=data.map(([s,r,bn,wa],n)=>{
  const y=-74+n*55,g=D.g(w,0,y),bg=D.R(g.g,-280,-13,560,44,paper,7);
  label(D,g,xs[0],13,s,'head');
  const rr=mark(D,g.g,xs[1],9,String(r),mint);
  const blocks=Array.from({length:3},(_,m)=>D.R(g.g,27+m*29,-3,22,24,m<bn?gold:pale,4));
  label(D,g,117,14,String(bn),'sm');
  const rate=bar(D,g.g,145,-3,82,24,wa,100,blue);
  label(D,g,253,14,wa+'%','sm');
  return {bg,rr,blocks,rate,wa,bn};
 });
 const info=note(D,w,0,100,'Process counts are instantaneous; rates use time windows');
 return b.finish((i,t)=>{
  rows.forEach(({bg,rr,blocks,rate,wa,bn},n)=>{
   D.paint(bg,(i===0&&n===0||i>0&&n>0)?gold:paper);
   D.paint(rr.g.querySelector('rect'),i===0?mint:pale);
   blocks.forEach((r,j)=>D.paint(r,i>0&&j<bn?gold:pale));
   rate.set(wa,i===2?within(t,2):0);
  });
  info.set(i===0?'r counts runnable tasks':i===1?'b counts blocked tasks, not queue depth':'wa is CPU time waiting on I/O');
 });
}
function confirmIO(part,k){
 const b=board(part,k,['Blocked tasks motivate device inspection','iostat measures device queue and latency','Writes await 48 ms; reads await 8 ms']);
 const {D,w}=b;
 const q=panel(D,w,-186,-27,215,174,'I/O request queue');
 const jobs=[-66,-22,22,66].map((x,n)=>mark(D,q.g.g,x,4,n%2?'W':'R',n%2?gold:blue));
 label(D,q.g,0,51,'Illustrated requests','sm');
 const device=panel(D,w,10,-27,158,174,'Device sda');
 const disk=diskIcon(D,device.g,0,-5);label(D,device.g,0,54,'Request I/O','sm');
 const a=arrow(D,w,-78,-22,-69,-22,teal),dot=D.ball(w,7,'teal');
 const m=panel(D,w,210,-27,192,174,'Sample');
 const fields=[['Read await','8 ms'],['Write await','48 ms'],['aqu-sz','4.10']].map(([name,value],n)=>{
  const y=-34+n*39;label(D,m.g,-73,y+10,name,'sm',ink,'start');const val=label(D,m.g,71,y+10,value,'head',ink,'end');return val;
 });
 const n=note(D,w,0,97,'Queue illustration; exact averages at right');
 return b.finish((i,t)=>{
  jobs.forEach((g,j)=>g.move(-66+j*44+(i===1&&j===3?13*within(t,1):0),4));
  D.paint(q.bg,i===0?gold:paper);D.paint(device.bg,i===1?gold:paper);D.paint(m.bg,i===2?mint:paper);
  fields.forEach(v=>k.vis(v,i===2?1:0));
  dot.move(-78+9*within(t,1),-22);k.vis(dot,i===1?1-within(t,1):0);
  n.set(i===0?'vmstat symptom is not a disk diagnosis':i===1?'Read device statistics for sda':'10 reads/s · 100 writes/s in sample');
 });
}
function intervals(part,k){
 const b=board(part,k,['Normal first report averages since boot','-y omits that first report','Observed interval reports device rates']);
 const {D,w}=b;
 const d=panel(D,w,-205,-29,176,143,'Device sda');
 diskIcon(D,d.g,0,-7);label(D,d.g,0,43,'Practice device','sm');
 const axis=panel(D,w,94,-55,410,116,'Sample timeline');
 const xs=[-135,0,135],names=['Boot avg','Interval 1','Interval 2'];
 D.L(axis.g.g,'M-155 2H155',ink,3);
 const dots=xs.map((x,n)=>{const r=D.O(axis.g.g,x,2,12,n===0?rose:mint);label(D,axis.g,x,32,names[n],'sm');return r;});
 const minus=D.L(axis.g.g,'M-145 -8l20 20m0 -20l-20 20',red,3);
 const tray=panel(D,w,94,56,410,82,'Selected interval · example');
 const vals=[['r/s','5'],['w/s','20'],['await','7 ms'],['aqu-sz','0.18']].map(([name,value],n)=>{
  const x=-145+n*97;label(D,tray.g,x,11,name,'sm');return label(D,tray.g,x,29,value,'head');
 });
 const n=note(D,w,0,111,'One displayed interval from iostat -y -x 1 2');
 return b.finish((i,t)=>{
  D.paint(d.bg,i===0?gold:paper);dots.forEach((r,j)=>D.paint(r,j===0?rose:i===2?mint:j===1&&i===1?gold:pale));
  k.vis(minus,i>0?1:0);vals.forEach(v=>k.vis(v,i===2?within(t,2):0));
  n.set(i===0?'Boot average would mix old workload':i===1?'Skip the since-boot report':'Compare current latency and rates');
 });
}
function persistence(part,k){
 const b=board(part,k,['Read and write latency in two intervals','Queue averages are 0.15 and 0.14','Busy time is 18% then 17%']);
 const {D,w}=b;
 const head=note(D,w,0,-122,'Two observed intervals · no saturation threshold');
 const data=[['Read await','2.00 ms','2.20 ms'],['Write await','8.00 ms','7.50 ms'],['aqu-sz','0.15','0.14'],['%util','18.0%','17.0%']];
 const values=[[2,2.2],[8,7.5],[.15,.14],[18,17]],max=[10,10,1,100],colors=[blue,gold,teal,mint];
 label(D,w,-27,-95,'Interval 1','head');label(D,w,172,-95,'Interval 2','head');
 const rows=data.map(([name,a,c],j)=>{
  const y=-80+j*43,g=D.g(w,0,y),bg=D.R(g.g,-282,-3,564,39,paper,6);
  label(D,g,-211,15,name,'head');
  const A=bar(D,g.g,-140,4,99,22,values[j][0],max[j],colors[j]);
  const B=bar(D,g.g,58,4,99,22,values[j][1],max[j],colors[j]);
  const av=label(D,g,7,20,a,'sm');const bv=label(D,g,204,20,c,'sm');
  return {bg,A,B,av,bv};
 });
 const info=note(D,w,0,101,'Await includes service and queue time');
 return b.finish((i,t)=>{
  rows.forEach(({bg,A,B,av,bv},j)=>{
   const order=j<2?0:j===2?1:2;
   D.paint(bg,i===order?gold:paper);
   A.set(values[j][0],i>=order?within(t,order):0);B.set(values[j][1],i>=order?within(t,order):0);
   k.vis(av,i>=order?1:0);k.vis(bv,i>=order?1:0);
  });
  info.set(i===0?'Latency includes queue and service time':i===1?'aqu-sz is average outstanding requests':'Utilization alone cannot prove saturation');
 });
}
function rank(part,k,memory=false){
 const b=board(part,k,memory?['Two processes use different resources','top sorts by %MEM in this snapshot','Renderer ranks above worker for memory']:['Two processes use different resources','top sorts by %CPU in this snapshot','Worker ranks above nginx for CPU']);
 const {D,w}=b;
 const data=memory?[{pid:'912',name:'worker',cpu:'25.0',mem:'1.2',v:1.2},{pid:'950',name:'renderer',cpu:'1.0',mem:'8.4',v:8.4}]:
  [{pid:'731',name:'nginx',cpu:'1.0',mem:'0.2',v:1},{pid:'912',name:'worker',cpu:'25.0',mem:'1.2',v:25}];
 const columns=['PID','Command','%CPU','%MEM','Ranked field'],xs=[-233,-125,-21,76,220];
 columns.forEach((n,i)=>label(D,w,xs[i],-109,n,'head'));
 const entries=data.map((p,i)=>{
  const g=D.g(w,0,-72+i*75),bg=D.R(g.g,-284,-28,568,59,paper,9);
  label(D,g,xs[0],6,p.pid,'head');label(D,g,xs[1],6,p.name,'head');
  const cpu=label(D,g,xs[2],6,p.cpu,'head'),mem=label(D,g,xs[3],6,p.mem,'head');
  const meter=bar(D,g.g,137,-15,132,30,p.v,memory?10:30,memory?blue:mint);
  return {g,bg,cpu,mem,meter,p,i};
 });
 const info=note(D,w,0,91,'Single snapshot, not evidence of a fault');
 return b.finish((i,t)=>{
  const amount=i===0?0:within(t,1);
  entries.forEach(({g,bg,cpu,mem,meter,p,i:n})=>{
   const old=-72+n*75,next=-72+(1-n)*75;
   // Fade out at the handoff, swap rank, then fade in: rows never overlap.
   g.move(0,amount>=.5?next:old);
   k.vis(g,i===1?Math.abs(amount-.5)*2:1);
   D.paint(bg,i>0&&n===1?gold:paper);
   cpu.colour(!memory&&i>0?'#236c62':ink);mem.colour(memory&&i>0?'#236c62':ink);
   meter.set(p.v,i?within(t,1):.2);
  });
  info.set(i===0?'Unsorted excerpt before choosing field':i===1?memory?'Sort by memory percentage':'Sort by CPU percentage':memory?'Observe growth before alleging a leak':'CPU use may be expected workload');
 });
}
function startBroad(part,k){
 const b=board(part,k,['Total RAM in the sample: 7.7 GiB','Available estimate: 5.3 GiB','Swap capacity 2.0 GiB; 0 B used']);
 const {D,w}=b;
 const items=[['RAM total','7.7 GiB',7.7,7.7,blue],['RAM available','5.3 GiB',5.3,7.7,mint],['Swap used','0 B / 2.0 GiB',0,2,gold]];
 const rows=items.map(([title,text,value,max,color],j)=>{
  const y=-106+j*64,g=D.g(w,0,y),bg=D.R(g.g,-282,-18,564,47,paper,8);
  label(D,g,-208,9,title,'head');
  const meter=bar(D,g.g,-132,-8,290,27,value,max,color);
  const val=label(D,g,227,10,text,'head');return {bg,meter,val,value};
 });
 const info=note(D,w,0,95,'Memory is one dimension of a service slowdown');
 return b.finish((i,t)=>{
  rows.forEach(({bg,meter,val,value},n)=>{D.paint(bg,n===i?gold:paper);meter.set(value,n<=i?within(t,n):0);k.vis(val,n<=i?1:0);});
  info.set(i===0?'Do not infer pressure from total alone':i===1?'Available estimates headroom':'No used swap; check disk and process data');
 });
}
function symptom(part,k){
 const b=board(part,k,['Reported slowdown: inspect writes','iostat snapshot: 200 writes/s to sda','98 ms write await; 9.10 outstanding average']);
 const {D,w}=b;
 const disk=panel(D,w,-206,-29,183,154,'I/O path');
 const dr=diskIcon(D,disk.g,0,-4);
 label(D,disk.g,0,52,'sda · virtual','head');
 const tokens=Array.from({length:3},()=>D.ball(w,8,'amber'));
 const a=arrow(D,w,-111,-27,-49,-27,teal);
 const readings=panel(D,w,141,-29,316,154,'Observed metrics');
 const data=[['Write rate','200 /s'],['Write await','98 ms'],['aqu-sz','9.10']];
 const values=data.map(([name,value],i)=>{
  const y=-32+i*35,g=D.g(readings.g.g,0,y),bg=D.R(g.g,-139,-3,278,29,pale,5);
  label(D,g,-126,17,name,'head',ink,'start');const val=label(D,g,124,17,value,'head',ink,'end');return {bg,val};
 });
 const info=note(D,w,0,98,'Illustrative write tokens, measured values at right');
 return b.finish((i,t)=>{
  tokens.forEach((g,n)=>{
   g.move(-109+n*22+6*within(t,i),-27);k.vis(g,i>0?1:0);
  });
  values.forEach(({bg,val},n)=>{D.paint(bg,i===2||i===1&&n===0?gold:pale);k.vis(val,i===2||i===1&&n===0?1:0);});
  D.paint(disk.bg,i===1?mint:paper);a.style.stroke=i>0?teal:muted;
  info.set(i===0?'Investigate symptom; do not stop services':i===1?'Rate alone is not latency':'Compare baseline and identify write workload');
 });
}
const scenes={
 'monitoring-1-1':broadLoad,'monitoring-1-2':memoryHeadroom,
 'monitoring-2-1':coreCount,'monitoring-2-2':windows,
 'monitoring-3-1':memoryFields,'monitoring-3-2':swapSample,
 'monitoring-4-1':vmQueue,'monitoring-4-2':confirmIO,
 'monitoring-5-1':intervals,'monitoring-5-2':persistence,
 'monitoring-6-1':(p,k)=>rank(p,k,false),'monitoring-6-2':(p,k)=>rank(p,k,true),
 'monitoring-7-1':startBroad,'monitoring-7-2':symptom,
};
export function monitoringScene(part,k){const render=scenes[part?.scene];return render?render(part,k):null;}
