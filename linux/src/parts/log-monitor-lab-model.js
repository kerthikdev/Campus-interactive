// Stateful, bounded models for Linux logs and metrics. All records, counters,
// paths and elapsed time below belong to a fictional disposable host.
import {createShell} from '../shell/engine.js';

const KiB=1024,MiB=KiB**2,GiB=KiB**3;
const ok=(out='')=>({code:0,out});
const fail=(err,code=1)=>({code,err});
const unsupported=()=>fail('Unsupported or unsafe command in the virtual training host.',127);
const PRIORITY={emerg:0,alert:1,crit:2,err:3,warning:4,notice:5,info:6,debug:7};
const record=(unit,source,message,time,priority=6,boot=0)=>({unit,source,message,time,priority,boot});
const journalSeed=[
 record('nginx.service','nginx[912]','configuration check passed','2026-11-25T09:00:00Z'),
 record('nginx.service','systemd[1]','Started nginx.service','2026-11-25T09:01:00Z'),
 record('ssh.service','sshd[731]','Server listening on port 22','2026-11-25T09:00:00Z'),
 record('ssh.service','sshd[731]','Authentication failure for invalid user','2026-11-25T09:30:00Z',4),
];
const filesSeed={
 '/var/log/example.log':['10:00 INFO publisher ready\n10:02 WARN queue busy\n','root'],
 '/var/log/auth.log':['10:01 sshd: Authentication failure\n','root'],
 '/var/log/syslog':['10:00 systemd: Started nginx.service\n','root'],
 '/etc/rsyslog.d/campus.conf':['local0.warning /var/log/campus.log\n','root'],
 '/etc/logrotate.d/example-app':['/var/log/example.log {\n    daily\n    rotate 2\n    compress\n    nodelaycompress\n    create 0640\n}\n','root'],
};
// Limit input to read-only journal query options and bounded values. The
// virtual engine then performs the actual metadata/time filtering.
function journalRead(cmd){
 if(!/^journalctl(?: |$)[A-Za-z0-9_./:=+\- "' ]*$/.test(cmd))return false;
 const words=cmd.match(/"[^"]*"|'[^']*'|[^\s"']+/g)??[];
 if(words.join(' ').replace(/\s+/g,' ')!==cmd.replace(/\s+/g,' '))return false;
 for(let i=1;i<words.length;i++){
  const [flag,inline]=words[i].split(/=(.*)/s);
  if(['--no-pager','-q'].includes(flag)&&inline===undefined)continue;
  if(!['-u','--unit','-p','--priority','-n','--lines','--since','-S','--until','-U','-b','--boot','-o','--output'].includes(flag))return false;
  if(inline===undefined&&['-b','--boot','-n','--lines'].includes(flag)&&!/^[-]?\d+$/.test(words[i+1]??''))continue;
  const raw=inline??words[++i];if(raw===undefined)return false;
  const value=raw.replace(/^['"]|['"]$/g,'');
  if(['-u','--unit'].includes(flag)&&!/^[-\w.]+$/.test(value))return false;
  if(['-p','--priority'].includes(flag)&&!Object.hasOwn(PRIORITY,value)&&!/^[0-7]$/.test(value))return false;
  if(['-n','--lines'].includes(flag)&&(!/^\d+$/.test(value)||Number(value)>100))return false;
  if(['-b','--boot'].includes(flag)&&!/^0$|^-[1-5]$/.test(value))return false;
  if(['-o','--output'].includes(flag)&&!['short','short-iso','cat'].includes(value))return false;
  if(['--since','-S','--until','-U'].includes(flag)&&!(/^(today|yesterday|\d{1,3} (?:minutes?|hours?|days?) ago|\d{2}:\d{2}(?::\d{2})?|\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?)?)$/.test(value)))return false;
 }
 return true;
}
const logPath='(?:/var/log/(?:example|auth|syslog|campus)(?:\\.log)?|/etc/rsyslog\\.d/campus\\.conf|/etc/logrotate\\.d/example-app)';
const textRead=new RegExp('^(?:ls /var/log|cat '+logPath+'|(?:tail|head) -n (?:[1-9]|[1-9][0-9]|100) '+logPath+'|grep(?: -n)? (?:[A-Za-z0-9_.-]+|\'[A-Za-z0-9 ._-]+\') /var/log/(?:example\\.log|auth\\.log|syslog|campus\\.log)|wc -l /var/log/(?:example\\.log|auth\\.log|syslog|campus\\.log))$');

function createLogHost(step){
 const entries=structuredClone(journalSeed),files=structuredClone(filesSeed);
 if(step===3)entries.push(
  record('ssh.service','sshd[302]','Older authentication warning','2026-11-25T08:15:00Z',4,-1),
  record('nginx.service','nginx[912]','Unrelated web warning','2026-11-25T09:25:00Z',4),
  record('ssh.service','sshd[731]','Connection throttled','2026-11-25T09:35:00Z',3),
 );
 if(step===4)files['/var/log/campus.log']=['','root'];
 if(step===5){
  files['/var/log/example.log.1.gz']=['[compressed archive, virtual]','root'];
  files['/var/log/example.log.2.gz']=['[compressed archive, virtual]','root'];
 }
 const shell=createShell({fixtures:{files}});
 const journalFiles=[{boot:-1,allocated:4*MiB},{boot:0,allocated:4*MiB}];
 const delivered=[];
 const archives=()=>[1,2].filter(n=>shell.inspect('/var/log/example.log.'+n+'.gz')).length;
 let events=0,marker=null,previewed=false,lastQuery=null;
 function textReadRun(cmd){
  return shell.run(cmd);
 }
 function allocated(){
  // The active log is preallocated in 4 MiB chunks, so small records do
  // not immediately change the allocated disk-usage report.
  const activeBytes=entries.filter(e=>e.boot===0).reduce((n,e)=>n+512+e.message.length*2,0);
  return journalFiles[0].allocated + Math.max(journalFiles[1].allocated,Math.ceil(activeBytes/(4*MiB))*4*MiB);
 }
 function rule(){
  const body=shell.inspect('/etc/rsyslog.d/campus.conf')?.content??'';
  const match=/^([a-z][a-z0-9]*)\.([a-z]+)\s+(\/var\/log\/campus\.log)\s*$/.exec(body);
  return match&&Object.hasOwn(PRIORITY,match[2])?{facility:match[1],level:PRIORITY[match[2]],target:match[3]}:null;
 }
 function rotatePlan(){
  const content=shell.inspect('/etc/logrotate.d/example-app')?.content??'';
  const config=/^([^\s]+)\s+\{\s*([\s\S]*)\}\s*$/.exec(content);
  const limit=Number(/^\s*rotate\s+(\d+)\s*$/m.exec(config?.[2]??'')?.[1]);
  if(!config||!Number.isInteger(limit)||limit<1||!/^\s*daily\s*$/m.test(config[2]))return fail('logrotate: invalid daily retention configuration');
  const now=Date.parse('2026-11-25T09:41:00Z'),last=Date.parse('2026-11-24T08:00:00Z');
  const path=config[1],due=(now-last)>=86400000,archiveCount=archives();
  previewed=true;
  return ok(['reading config file /etc/logrotate.d/example-app','considering log '+path,due?'  log needs rotating':'  log does not need rotating',
   ...(due&&archiveCount>=limit?['  would expire '+path+'.'+limit+'.gz']:[]),
   ...(due?['  would retain '+limit+' compressed archives','  would create a new 0640 logfile']:[]),
   'debug mode: no files or rotation state changed'].join('\n'));
 }
 function execute(cmd){
  const logger=/^logger -p ([a-z][a-z0-9]*)\.([a-z]+) '([A-Za-z0-9 _.:-]{1,64})'$/.exec(cmd);
  if(step===4&&logger){
   const [,facility,severity,message]=logger;
   if(!Object.hasOwn(PRIORITY,severity)||!/^local[0-7]$/.test(facility))return fail('logger: unsupported facility or priority',2);
   if(events>=100)return fail('Virtual event limit reached; reset the lab.',2);
   events++;
   const time=new Date(Date.parse('2026-11-25T09:41:00Z')+events*1000).toISOString();
   const e={...record('campus-session.service','logger[420]',message,time,PRIORITY[severity]),facility,severity,id:events};
   entries.push(e);
   const r=rule();
   if(r&&facility===r.facility&&e.priority<=r.level){
    const line=time.slice(11,19)+' '+facility+'.'+severity+' '+message;
    const file=shell.inspect(r.target);
    if(!file)return fail('rsyslog: virtual destination unavailable');
    file.content+=line+'\n';
    delivered.push({...e,line});
    if(cmd==="logger -p local0.warning 'campus test'")marker=e.id;
   }
   return ok();
  }
  if(step===4&&cmd==='sudo rsyslogd -N1')return rule()?ok('rsyslogd: End of config validation run. Bye.'):fail('rsyslogd: invalid selector or destination');
  if(step===5&&cmd==='sudo logrotate -d /etc/logrotate.d/example-app')return rotatePlan();
  if(cmd==='journalctl --disk-usage')return ok('Archived and active journals take up '+(allocated()/MiB).toFixed(1)+'M in the file system.');
  if(journalRead(cmd)){
   const reader=createShell({fixtures:{systemd:{entries:structuredClone(entries)}}});
   const result=reader.run(cmd);
   if(!result.code)lastQuery=result.out==='-- No entries --'?0:result.out.split('\n').filter(Boolean).length;
   return result;
  }
  if(textRead.test(cmd)){
   const result=textReadRun(cmd);
   if(!result.code)lastQuery=result.out?.split('\n').filter(Boolean).length??0;
   return result;
  }
  return unsupported();
 }
 return {
  execute,
  canRead:cmd=>cmd==='journalctl --disk-usage'||journalRead(cmd)||textRead.test(cmd),
  canExperiment:cmd=>step===4&&/^logger -p /.test(cmd),
  verifies(cmd,result){
   if(step===4&&cmd==='tail -n 2 /var/log/campus.log'){
    return marker!==null&&delivered.slice(-2).some(e=>e.id===marker&&result.out?.includes(e.line));
   }
   if(step===4&&cmd==="logger -p local0.warning 'campus test'")return marker!==null;
   if(step===5&&cmd.startsWith('sudo logrotate -d'))return previewed;
   return true;
  },
  status(){
   if(step===4)return delivered.length?'Campus event recorded · '+delivered.length:'No generated events';
   if(step===5)return previewed?'Dry run · '+archives()+' archives intact':'Rotation due · '+archives()+' archives';
   if(lastQuery!==null)return 'Read '+lastQuery+' record(s)';
   return 'Journal '+entries.length+' fixture records';
  },
 };
}

const mem={total:7885,free:3072,cache:2663,reclaimable:2355,swapTotal:2048,swapUsed:0};
const memory=()=>({...mem,used:mem.total-mem.free-mem.cache,available:mem.free+mem.reclaimable});
const humanMiB=n=>n===0?'0B':n>=1024?(n/1024).toFixed(1)+'Gi':n+'Mi';
const sample=(r,b,cpu,reads,writes,rLatency,wLatency,busy,worker=25,renderer=1)=>({
 r,b,cpu,reads,writes,rLatency,wLatency,busy,worker,renderer,readKiB:reads*8,writeKiB:writes*12,swapIn:0,swapOut:0,
});
const ordinary=[sample(1,0,[3,2,95,0],5,20,2,8,180),sample(1,0,[4,3,93,0],6,18,2.2,7.5,170)];
const blocked=[sample(1,3,[3,2,52,43],10,100,8,48,760),sample(1,2,[4,3,56,37],12,95,7.5,43,710)];
const slow=[sample(1,9,[2,3,45,50],5,200,8,98,980),sample(1,8,[3,3,48,46],6,180,7,90,950)];
const processWork=[sample(1,0,[5,2,93,0],3,12,2,6,110,25,1),sample(1,0,[6,2,92,0],4,14,2.5,7,130,30,2)];
function createMonitorHost(step){
 const cpus=4, intervals=step===4?blocked:step===7?slow:step===6?processWork:ordinary;
 const m=memory();
 let load=[.21,.34,.30],time=0,current=ordinary[0];
 const totals={seconds:12*86400+3*3600+7*60,cpu:[0,0,0,0],read:0,write:0,rKiB:0,wKiB:0,readMs:0,writeMs:0,busyMs:0,swapIn:0,swapOut:0};
 const initialSeconds=totals.seconds;
 const cpuKeys=[3,2,95,0];
 totals.cpu=cpuKeys.map(p=>initialSeconds*cpus*p);
 Object.assign(totals,{read:initialSeconds*5,write:initialSeconds*20,rKiB:initialSeconds*40,wKiB:initialSeconds*240,readMs:initialSeconds*10,writeMs:initialSeconds*160,busyMs:initialSeconds*180});
 const procs=[
   {pid:912,user:'campus',name:'worker',rss:95,ticks:0},
   {pid:731,user:'root',name:'nginx',rss:16,ticks:0},
   {pid:950,user:'campus',name:'renderer',rss:662,ticks:0},
 ];
 function clone(){return structuredClone(totals);}
 const boot={seconds:0,cpu:[0,0,0,0],read:0,write:0,rKiB:0,wKiB:0,readMs:0,writeMs:0,busyMs:0,swapIn:0,swapOut:0};
 function advance(seconds){
  for(let n=0;n<seconds;n++){
   const next=intervals[time%intervals.length];
   current=next;time++;totals.seconds++;
   next.cpu.forEach((v,i)=>totals.cpu[i]+=v*cpus);
   totals.read+=next.reads;totals.write+=next.writes;
   totals.rKiB+=next.readKiB;totals.wKiB+=next.writeKiB;
   totals.readMs+=next.reads*next.rLatency;totals.writeMs+=next.writes*next.wLatency;
   totals.busyMs+=next.busy;totals.swapIn+=next.swapIn;totals.swapOut+=next.swapOut;
   load=load.map((l,i)=>l*Math.exp(-1/[60,300,900][i])+(next.r+next.b)*(1-Math.exp(-1/[60,300,900][i])));
   procs[0].ticks+=next.worker;procs[1].ticks++;procs[2].ticks+=next.renderer;
  }
 }
 function delta(a,b){
  const seconds=b.seconds-a.seconds;
  const cpu=b.cpu.map((v,i)=>v-a.cpu[i]),sum=cpu.reduce((n,v)=>n+v,0);
  const percentages=cpu.map(v=>Math.round(100*v/sum));percentages[2]+=100-percentages.reduce((n,v)=>n+v,0);
  const read=b.read-a.read,write=b.write-a.write,rMs=b.readMs-a.readMs,wMs=b.writeMs-a.writeMs;
  return {cpu:percentages,si:(b.swapIn-a.swapIn)/seconds,so:(b.swapOut-a.swapOut)/seconds,
   read:read/seconds,write:write/seconds,rKiB:(b.rKiB-a.rKiB)/seconds,wKiB:(b.wKiB-a.wKiB)/seconds,
   rAwait:read?rMs/read:0,wAwait:write?wMs/write:0,await:read+write?(rMs+wMs)/(read+write):0,
   queue:(rMs+wMs)/(1000*seconds),util:(b.busyMs-a.busyMs)/(10*seconds)};
 }
 const fmt=(v,n=1)=>Number(v).toFixed(n);
 const vmRow=(a,b)=>{const d=delta(a,b);return [current.r,current.b,fmt(d.si,0),fmt(d.so,0),...d.cpu].map(v=>String(v).padStart(3)).join(' ');};
 const diskHeader='Device  r/s  w/s  rkB/s  wkB/s  r_await  w_await  aqu-sz  %util';
 const diskRow=(a,b)=>{const d=delta(a,b);return ['sda',fmt(d.read,1),fmt(d.write,1),fmt(d.rKiB,0),fmt(d.wKiB,0),fmt(d.rAwait,2),fmt(d.wAwait,2),fmt(d.queue,2),fmt(d.util,1)].join('  ');};
 function execute(cmd){
  if(cmd==='nproc')return ok(String(cpus));
  if(cmd==='uptime')return ok('up 12 days, 3:'+String(Math.floor((7*60+time)/60)).padStart(2,'0')+', load average: '+load.map(v=>fmt(v,2)).join(', '));
  if(cmd==='free -h')return ok('             total  used  free  buff/cache available\nMem:         '+[m.total,m.used,m.free,m.cache,m.available].map(humanMiB).join('  ')+'\nSwap:        '+[m.swapTotal,m.swapUsed,m.swapTotal-m.swapUsed].map(humanMiB).join('  '));
  const vm=/^vmstat(?: ([1-5]) ([1-5]))?$/.exec(cmd);
  if(vm){
   const seconds=Number(vm[1]??1),count=Number(vm[2]??1);
   const rows=['  r   b  si  so  us  sy  id  wa',vmRow(boot,clone())];
   for(let n=1;n<count;n++){const before=clone();advance(seconds);rows.push(vmRow(before,clone()));}
   return ok(rows.join('\n'));
  }
  const disk=/^iostat( -y)? -x ([1-5]) ([1-5])$/.exec(cmd);
  if(disk){
   const omit=Boolean(disk[1]),seconds=Number(disk[2]),count=Number(disk[3]),rows=[diskHeader];
   if(!omit)rows.push(diskRow(boot,clone()));
   for(let n=omit?0:1;n<count;n++){const before=clone();advance(seconds);rows.push(diskRow(before,clone()));}
   return ok(rows.join('\n'));
  }
  const top=/^top -b -n ([1-3]) -o %(CPU|MEM)$/.exec(cmd);
  if(top){
   const reports=[];
   for(let n=0;n<Number(top[1]);n++){
    const previous=Object.fromEntries(procs.map(p=>[p.pid,p.ticks]));
    advance(1);
    const ranked=procs.map(p=>({...p,cpu:100*(p.ticks-previous[p.pid])/100,pctMem:100*p.rss/m.total})).sort((a,b)=>top[2]==='CPU'?b.cpu-a.cpu:b.pctMem-a.pctMem);
    reports.push('PID USER     %CPU %MEM COMMAND\n'+ranked.map(p=>[String(p.pid).padEnd(4),p.user.padEnd(8),fmt(p.cpu).padStart(5),fmt(p.pctMem).padStart(4),p.name].join(' ')).join('\n'));
   }
   return ok(reports.join('\n\n'));
  }
  return unsupported();
 }
 return {
  execute,
  canRead:cmd=>/^(?:nproc|uptime|free -h|vmstat(?: [1-5] [1-5])?|iostat(?: -y)? -x [1-5] [1-5]|top -b -n [1-3] -o %(?:CPU|MEM))$/.test(cmd),
  canExperiment:()=>false,
  verifies:()=>true,
  status:()=>step===4||step===7?('t+'+time+'s · I/O wait '+current.cpu[3]+'%'):('t+'+time+'s · '+humanMiB(m.available)+' available'),
 };
}

// Exact guided checks are retained, but the host can safely execute additional
// read-only queries and bounded logger experiments. A useful query isn't
// automatically evidence of the specific exercise, and unsupported input
// never advances the checklist or reaches the actual computer.
export function createLogMonitorLab(id,oneBased,goal,commands){
 const host=id==='logs'?createLogHost(oneBased):createMonitorHost(oneBased);
 let next=0;
 const done=()=>next===commands.length;
 const hint=()=>done()?'All required checks recorded. Reset to repeat.':'Next: '+commands[next];
 function run(raw){
  const cmd=String(raw).trim(),expected=commands[next],known=commands.includes(cmd);
  const previously=commands.slice(0,next).includes(cmd);
  if(cmd!==expected&&known&&!previously)return {code:1,err:'Complete the preceding evidence check first.',solved:false,hint:hint()};
  const read=host.canRead(cmd),experiment=host.canExperiment(cmd);
  if(cmd!==expected&&!read&&!experiment)return {...unsupported(),solved:false,hint:hint()};
  if(done()&&experiment&&known)return {code:2,err:'The required marker was already generated. Reset to repeat the exercise.',solved:false,hint:hint()};
  const result=host.execute(cmd);
  if(result.code!==0)return {...result,solved:false,hint:hint()};
  if(cmd===expected){
   if(!host.verifies(cmd,result))return {...result,code:1,err:'Required evidence is absent. Recreate the expected marker, then read the destination again.',solved:false,hint:hint()};
   next++;
   return {...result,solved:done(),hint:done()?'':hint()};
  }
  return {...result,solved:known&&done(),hint:hint()};
 }
 return {goal:goal+' Virtual simulation; extra supported queries never advance the checklist.',commands:[...commands],status:()=>['Virtual web01',next+' / '+commands.length+' verified',host.status()],run};
}
