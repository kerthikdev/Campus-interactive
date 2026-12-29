// Bounded cgroup v2 teaching model. Every object, process, counter and device is
// fictional; no command is evaluated by a shell, OS, network or host runtime.
const ROOT='/sys/fs/cgroup',LAB=ROOT+'/lab',LEAF=LAB+'/lesson',STAGE=LAB+'/staging';
const SLICE=ROOT+'/lesson.slice',SERVICE=SLICE+'/lesson-worker.service';
const controllers=['cpu','io','memory','pids'],rootControllers=['cpuset','cpu','io','memory','hugetlb','pids'];
const MiB=1048576,device='252:0';
const queryResult=(out='')=>({code:0,out});
const error=(err,code=2)=>({code,err});
const record=(o)=>Object.entries(o).map(([key,value])=>key+' '+value).join('\n');
function group(path,parent,available=controllers,enabled=[]){
 return {path,parent,available:[...available],enabled:[...enabled],members:new Set(),weight:100,quota:'max',period:100000,
   cpu:{usage_usec:0,user_usec:0,system_usec:0},memory:0,high:'max',max:'max',
   memoryEvents:{low:0,high:0,max:0,oom:0,oom_kill:0},io:{rbps:'max',wbps:'max',riops:'max',wiops:'max'},ioWeight:100,
   ioStat:{rbytes:0,wbytes:0,rios:0,wios:0},tasks:0,pidsMax:'max',pidsEvents:{max:0}};
}
function fixture(n){
 const groups=new Map(),proc=new Map(),add=(path,parent,available,enabled)=>{
   const g=group(path,parent,available,enabled);groups.set(path,g);return g;
 };
 add(ROOT,null,rootControllers,controllers);
 const parent=add(LAB,ROOT,controllers,controllers);
 const staging=add(STAGE,LAB),leaf=n===3?null:add(LEAF,LAB);
 const addProc=(pid,comm,path,tasks=1)=>{proc.set(pid,{pid,comm,path,tasks});const g=groups.get(path);g.members.add(pid);g.tasks+=tasks;};
 if(n===1){parent.enabled=[];staging.available=[];if(leaf)leaf.available=[];addProc(100,'bash',LAB);}
 else if(n===3)addProc(420,'sleep',STAGE);
 else if(n===8||n===9){
   // Systemd owns a separate subtree; not the manually delegated exercise.
   add(SLICE,ROOT,controllers,controllers);const service=add(SERVICE,SLICE);addProc(420,'sleep',SERVICE);
   if(n===9)service.cpu={usage_usec:200000,user_usec:160000,system_usec:40000};
 }else if(n===10)addProc(420,'bash',LEAF);
 else if(leaf)addProc(420,'sleep',LEAF,n===7?6:1);
 if(n===5){leaf.memory=64*MiB;leaf.max=128*MiB;leaf.memoryEvents.high=3;}
 if(n===6)leaf.io={rbps:MiB,wbps:'max',riops:100,wiops:'max'};
 if(n===7){leaf.pidsMax=16;leaf.pidsEvents.max=2;}
 if(n===10)leaf.quota=50000;
 return {groups,proc,self:100,serviceRuntime:false,sampled:false};
}
function pathOf(raw){
 const trimmed=raw.trim();
 const dequoted=trimmed.startsWith('"')&&trimmed.endsWith('"')?trimmed.slice(1,-1):trimmed;
 const p=dequoted.replace(/^\$LAB_CGROUP(?=\/|$)/,LAB);
 return /^\/sys\/fs\/cgroup(?:\/[a-zA-Z0-9._-]+)*$/.test(p)&&!p.split('/').some(s=>s==='.'||s==='..')?p:null;
}
function descendants(F,g){return [...F.groups.values()].filter(x=>x.path===g.path||x.path.startsWith(g.path+'/'));}
function accumulated(F,g,key){
 return descendants(F,g).reduce((sum,c)=>sum+c[key],0);
}
function readFile(F,fullname){
 if(!fullname)return error('Invalid virtual cgroup path.');
 const slash=fullname.lastIndexOf('/'),path=fullname.slice(0,slash),file=fullname.slice(slash+1),g=F.groups.get(path);
 if(!g)return error('No such virtual cgroup.',1);
 const prefix=file.split('.')[0];
 if(controllers.includes(prefix)&&!g.available.includes(prefix))return error('Controller is not available for this group.',1);
 const values={
  'cgroup.controllers':()=>g.available.join(' '),'cgroup.subtree_control':()=>g.enabled.join(' '),
  'cgroup.procs':()=>[...g.members].sort((a,b)=>a-b).join('\n'),
  'cgroup.events':()=>record({populated:Number(descendants(F,g).some(c=>c.members.size||c.tasks)),frozen:0}),
  'cpu.weight':()=>String(g.weight),'cpu.max':()=>g.quota+' '+g.period,'cpu.stat':()=>record(g.cpu),
  'memory.current':()=>String(accumulated(F,g,'memory')),'memory.high':()=>String(g.high),'memory.max':()=>String(g.max),
  'memory.events':()=>record(g.memoryEvents),
  'io.max':()=>device+' '+Object.entries(g.io).map(([key,val])=>key+'='+val).join(' '),
  'io.weight':()=>String('default '+g.ioWeight),'io.stat':()=>device+' '+Object.entries(g.ioStat).map(([key,val])=>key+'='+val).join(' '),
  'pids.current':()=>String(accumulated(F,g,'tasks')),'pids.max':()=>String(g.pidsMax),'pids.events':()=>record(g.pidsEvents)
 };
 return values[file]?queryResult(values[file]()):error('Unsupported virtual cgroup file.',1);
}
function move(F,pid,target){
 const p=F.proc.get(pid),g=F.groups.get(target);
 if(!p||!g||g.enabled.length||!target.startsWith(LAB+'/')||!p.path.startsWith(LAB+'/'))return error('PID or delegated leaf not authorized.',1);
 const from=F.groups.get(p.path);from.members.delete(pid);from.tasks-=p.tasks;
 p.path=target;g.members.add(pid);g.tasks+=p.tasks;return queryResult();
}
function cpuSample(g,usage){
 const user=Math.floor(usage*.8);g.cpu.usage_usec+=usage;g.cpu.user_usec+=user;g.cpu.system_usec+=usage-user;
}
function help(){return queryResult('Local virtual commands only:\ncat "$LAB_CGROUP/lesson/cgroup.procs"\ncat "$LAB_CGROUP/lesson/cpu.stat"\ncat "$LAB_CGROUP/lesson/io.stat"\nlab-sample cpu <demand-usec> <sibling-usec>\nlab-sample memory <requested-MiB>\nlab-sample io <read-bytes> <read-ops>\nlab-sample pids <new-tasks>\nSamples are bounded fictional workload requests, not host commands.');}
function sample(F,n,cmd){
 const fields=cmd.split(/\s+/),[,kind,...args]=fields;
 const ints=args.map(Number);
 if(args.some(s=>!/^\d+$/.test(s))||ints.some(x=>!Number.isSafeInteger(x)))return error('Use bounded nonnegative integers.');
 const g=F.groups.get(LEAF);
 if(!g)return error('No lesson leaf exists yet.');
 const [a,b]=ints;
 if(kind==='cpu'&&n===4&&args.length===2&&a<=g.period&&b<=g.period){
   // One fictional processing unit per period. Work-conserving weight sharing
   // under contention, then group bandwidth cap. This is not a scheduler model.
   const share=Math.floor(g.period*g.weight/(g.weight+100));
   const available=a+b<=g.period?a:Math.min(a,Math.max(share,g.period-b));
   const used=Math.min(available,g.quota==='max'?g.period:g.quota);
   cpuSample(g,used);
   return queryResult('period_usec '+g.period+'\nusage_delta_usec '+used+'\nunused_demand_usec '+(a-used)+'\nquota_limited '+Number(used<available));
 }
 if(kind==='memory'&&n===5&&args.length===1&&a<=256){
   const requested=a*MiB;
   if(g.high!=='max'&&requested>g.high)g.memoryEvents.high++;
   // Reclaim to high where possible; this simple demand is modeled as
   // unreclaimable above high, so max rejects the extra allocation.
   if(g.max!=='max'&&requested>g.max){g.memoryEvents.max++;return queryResult('Allocation request exceeds memory.max; rejected in virtual model.\nNo OOM kill simulated.');}
   g.memory=requested;
   return queryResult('memory.current '+g.memory+'\nmemory.events high '+g.memoryEvents.high);
 }
 if(kind==='io'&&n===6&&args.length===2&&a<=16*MiB&&b<=10000&&((a===0)===(b===0))){
   // Uniform-sized fictional requests in one simulated second: apply both
   // byte/s and IOPS limits, allowing only whole operations.
   const operations=b===0?0:Math.min(b,g.io.riops==='max'?b:g.io.riops,g.io.rbps==='max'?b:Math.floor(g.io.rbps*b/a));
   const bytes=b===0?0:Math.floor(a*operations/b);
   g.ioStat.rbytes+=bytes;g.ioStat.rios+=operations;
   return queryResult('read_bytes '+bytes+'\nread_operations '+operations+'\ndeferred_operations '+(b-operations));
 }
 if(kind==='pids'&&n===7&&args.length===1&&a<=64){
   const admitted=Math.min(a,g.pidsMax==='max'?a:Math.max(0,g.pidsMax-g.tasks));g.tasks+=admitted;
   g.pidsEvents.max+=a-admitted;
   return queryResult('admitted_tasks '+admitted+'\nrejected_tasks '+(a-admitted)+'\npids.current '+g.tasks);
 }
 return error('Sample unavailable for this lesson or outside its safe bound.');
}
function execute(F,n,cmd,planned=false){
 if(cmd==='lab-help')return help();
 if(cmd.startsWith('lab-sample '))return sample(F,n,cmd);
 if(cmd==='findmnt -T /sys/fs/cgroup -o FSTYPE,TARGET')return queryResult('FSTYPE  TARGET\ncgroup2 /sys/fs/cgroup');
 if(cmd===`printf '%s\\n' "$LAB_CGROUP"`)return queryResult(LAB);
 if(cmd==='lsblk -o NAME,MAJ:MIN')return queryResult('NAME   MAJ:MIN\nvda    252:0\n└─vda1 252:1');
 if(cmd==='ps -p 420 -o pid,comm'){
   const p=F.proc.get(420);return p?queryResult('  PID COMMAND\n  420 '+p.comm):error('No such virtual PID.',1);
 }
 if(cmd==='lsns -t pid -p 420'&&F.proc.has(420))return queryResult('NS         TYPE NPROCS PID COMMAND\n4026532500 pid       1 420 '+F.proc.get(420).comm);
 const proc=cmd.match(/^cat \/proc\/(self|\d+)\/cgroup$/);
 if(proc){const p=F.proc.get(proc[1]==='self'?F.self:Number(proc[1]));return p?queryResult('0::'+(p.path.slice(ROOT.length)||'/')):error('No such virtual PID.',1);}
 if(cmd==='systemd-cgls'){
   const g=F.groups.get(SERVICE);if(!g)return error('No prepared managed service in this fixture.',1);
   return queryResult('Control group /:\nlesson.slice\n└─lesson-worker.service\n'+[...g.members].map(pid=>'  └─'+pid+' '+F.proc.get(pid).comm).join('\n'));
 }
 if(cmd==='systemctl show lesson-worker.service -p Slice -p ControlGroup'){
   return F.groups.has(SERVICE)?queryResult('Slice=lesson.slice\nControlGroup='+SERVICE.slice(ROOT.length)):error('Unknown unit.',1);
 }
 if(cmd==='systemctl show lesson-worker.service -p CPUWeight'){
   const g=F.groups.get(SERVICE);return g?queryResult('CPUWeight='+g.weight):error('Unknown unit.',1);
 }
 if(cmd.startsWith('cat ')){
   const path=pathOf(cmd.slice(4));
   if(path===SERVICE+'/cpu.stat'&&n===9&&planned&&F.sampled)cpuSample(F.groups.get(SERVICE),150000);
   const result=readFile(F,path);
   if(path===SERVICE+'/cpu.stat'&&n===9&&planned&&result.code===0)F.sampled=true;
   return result;
 }
 // Only the next lesson-approved mutation can ever change policy or membership.
 if(!planned)return error('Mutation is not the next approved guided action; no state changed.');
 if(cmd==='mkdir "$LAB_CGROUP/lesson"'&&n===3){
   if(F.groups.has(LEAF))return error('Virtual group already exists.',1);
   const parent=F.groups.get(LAB);F.groups.set(LEAF,group(LEAF,LAB,parent.enabled));return queryResult();
 }
 if(cmd==='echo 420 > "$LAB_CGROUP/lesson/cgroup.procs"'&&n===3)return move(F,420,LEAF);
 const g=F.groups.get(LEAF);
 if(cmd==='echo 200 > "$LAB_CGROUP/lesson/cpu.weight"'&&n===4){g.weight=200;return queryResult();}
 if(cmd==='echo 50000 100000 > "$LAB_CGROUP/lesson/cpu.max"'&&n===4){g.quota=50000;g.period=100000;return queryResult();}
 if(cmd==='echo 100663296 > "$LAB_CGROUP/lesson/memory.high"'&&n===5){g.high=96*MiB;return queryResult();}
 if(cmd==='sudo systemctl set-property --runtime lesson-worker CPUWeight=200'&&n===8){F.groups.get(SERVICE).weight=200;F.serviceRuntime=true;return queryResult();}
 return error('Unsupported virtual command.',127);
}
export function createCgroupsLab(number,goal,checks){
 if(number<1||number>10||!Array.isArray(checks))throw new RangeError('Unknown cgroups step');
 const F=fixture(number);let next=0;
 const commands=checks.map(c=>c.command),solved=()=>next===checks.length;
 return {goal:'Virtual cgroups: '+goal+' Guided commands run in a fictional model. Try lab-help for optional bounded samples.',commands,
 status:()=>['Virtual · cgroups',next?checks[next-1].badge:'Ready',next+'/'+checks.length+' checks'],
 run(input){
   const cmd=typeof input==='string'?input.trim():'',planned=!solved()&&cmd===commands[next];
   // Extra observations may read live model state but never count as evidence.
   const result=execute(F,number,cmd,planned);
   if(result.code!==0)return {...result,solved:false,hint:'No guided progress. '+(!solved()?'Next: '+commands[next]:'Reset to repeat the virtual exercise.')};
   if(planned)next++;
   return {...result,solved:planned&&solved(),hint:planned?(solved()?'All virtual checks complete.':'Evidence recorded. Continue with the next guided command.'):'Virtual exploration only; checklist unchanged.'};
 }};
}
