// Seven independent, deterministic training snapshots. No host calls, real
// endpoints, filesystem access or service invocations are used here.
const ok=(out='')=>({code:0,out});
const observed=(code,out='')=>({code,out});
const refused=(err='This virtual change is not authorized at this checkpoint.')=>({code:1,out:'',err});
const configPath='/etc/nginx/nginx.conf';
const reviewed='events {}\nhttp {\n    server {\n        listen 80;\n        location / { return 200 "Campus"; }\n    }\n}\n';
const damaged=reviewed+'}\n';
const request='curl -I http://127.0.0.1/';
const statusCommand='systemctl status nginx.service --no-pager';
const journalCommand='journalctl -u nginx.service -n 10 --no-pager';
const syntaxCommand='sudo nginx -t';
const restoreCommand='sudo cp nginx.conf.reviewed '+configPath;
const restartCommand='sudo systemctl restart nginx.service';
const startCommand='sudo systemctl start nginx.service';
const activeCommand='systemctl is-active nginx.service';
const vmstatCommand='vmstat 1 3';
const cpuSamples=[
 [2,0,0,320000,20000,90000,0,0,1,3,90,300,20,5,74,1,0],
 [6,0,0,318000,20000,90000,0,0,1,3,450,1120,90,5,4,1,0],
 [7,0,0,316000,20000,90000,0,0,1,3,460,1200,91,5,3,1,0],
];
const memSamples=[
 [1,0,1.5*1024**2,124000,8000,480000,0,0,1,2,100,250,8,2,89,1,0],
 [2,1,1.5*1024**2,122880,8000,480000,240,320,1,2,400,800,20,5,50,25,0],
 [2,1,1.5*1024**2,122880,8000,480000,220,300,1,2,410,820,21,5,49,25,0],
];
const header=' r b swpd free buff cache si so bi bo in cs us sy id wa st';
const plans=[
 [request,'ss -ltn'],
 ['uptime','nproc',vmstatCommand,'ps -eo pid,comm,pcpu --sort=-pcpu | head -n 3'],
 ['free -h',vmstatCommand,'journalctl -k -n 10 --no-pager'],
 ['df -h /srv','df -i /srv','sudo lsof +L1'],
 ['ip -br address','ip route get 192.0.2.10','getent ahosts app.example.invalid'],
 [request,statusCommand,journalCommand,syntaxCommand,restoreCommand,syntaxCommand,restartCommand,activeCommand,request],
 [request,'systemctl --failed --no-pager',statusCommand,syntaxCommand,startCommand,activeCommand,request],
];
function metricSnapshot(step){
 const cpu=step===2?{cores:4,load:[7.21,6.80,5.90],samples:cpuSamples,processes:[{pid:1120,comm:'nginx',pcpu:2},{pid:2415,comm:'render-worker',pcpu:185}]}:null;
 const memory=step===3?{totalMi:8192,availableMi:180,freeMi:120,sharedMi:32,cacheMi:480,swapMi:2048,swapUsedMi:1536,samples:memSamples,oom:{pid:2415,comm:'render-worker'}}:null;
 const disk=step===4?{path:'/srv',device:'/dev/vdb1',capacityTenthsGi:100,usedTenthsGi:62,inodes:65536,usedInodes:65536,open:[{comm:'writer',pid:3210,user:'alex',fd:'3w',type:'REG',device:'252,1',bytes:2048,links:0,inode:42}]}:null;
 const network=step===5?{interfaces:[{name:'lo',state:'UNKNOWN',address:'127.0.0.1/8'},{name:'eth0',state:'UP',address:'192.0.2.20/24'}],route:{target:'192.0.2.10',dev:'eth0'},names:new Map()}:null;
 const samples=cpu?.samples??memory?.samples;
 const vmstat=()=>header+'\n'+samples.map(v=>' '+v.join(' ')).join('\n');
 const fsRow=(inodes)=>{
  const used=inodes?disk.usedInodes:disk.usedTenthsGi,total=inodes?disk.inodes:disk.capacityTenthsGi,available=total-used,pct=Math.ceil(100*used/total);
  if(inodes)return `Filesystem Inodes IUsed IFree IUse% Mounted on\n${disk.device}   ${total} ${used}     ${available}  ${pct}% ${disk.path}`;
  return `Filesystem  Size  Used Avail Use% Mounted on\n${disk.device}    ${total/10}G  ${used/10}G  ${available/10}G  ${pct}% ${disk.path}`;
 };
 const read=cmd=>{
  if(cpu){
   if(cmd==='uptime')return ok('12:00:00 up 2 days, 1 user, load average: '+cpu.load.map(v=>v.toFixed(2)).join(', '));
   if(cmd==='nproc')return ok(String(cpu.cores));
   if(cmd==='ps -eo pid,comm,pcpu --sort=-pcpu | head -n 3'||cmd==='ps -eo pid,comm,pcpu --sort=-pcpu')return ok('  PID COMMAND         %CPU\n'+[...cpu.processes].sort((a,b)=>b.pcpu-a.pcpu).map(({pid,comm,pcpu})=>String(pid).padStart(5)+' '+comm.padEnd(14)+' '+String(pcpu).padStart(5)).join('\n'));
  }
  if(samples&&cmd===vmstatCommand)return ok(vmstat());
  if(memory){
   if(cmd==='free -h')return ok('             total  used  free  shared  buff/cache  available\nMem:         '+(memory.totalMi/1024).toFixed(1)+'Gi '+((memory.totalMi-memory.availableMi)/1024).toFixed(1)+'Gi '+memory.freeMi+'Mi '+memory.sharedMi+'Mi    '+memory.cacheMi+'Mi       '+memory.availableMi+'Mi\nSwap:        '+(memory.swapMi/1024).toFixed(1)+'Gi '+(memory.swapUsedMi/1024).toFixed(1)+'Gi '+(memory.swapMi-memory.swapUsedMi)+'Mi');
   if(cmd==='journalctl -k -n 10 --no-pager'||cmd==='journalctl -k --no-pager')return ok(`Out of memory: Killed process ${memory.oom.pid} (${memory.oom.comm})`);
  }
  if(disk){
   if(cmd==='df -h /srv'||cmd==='df -h')return ok(fsRow(false));
   if(cmd==='df -i /srv'||cmd==='df -i')return ok(fsRow(true));
   if(cmd==='sudo lsof +L1'||cmd==='lsof +L1')return ok('COMMAND PID  USER FD TYPE DEVICE SIZE/OFF NLINK NODE NAME\n'+disk.open.filter(f=>f.links===0).map(f=>`${f.comm}  ${f.pid} ${f.user}  ${f.fd} ${f.type}  ${f.device}     ${f.bytes}     ${f.links}   ${f.inode} (deleted)`).join('\n'));
  }
  if(network){
   if(cmd==='ip -br address'||cmd==='ip -br addr')return ok(network.interfaces.map(i=>i.name.padEnd(7)+i.state.padEnd(i.name==='lo'?8:8)+i.address).join('\n'));
   if(cmd==='ip route show'||cmd==='ip route')return ok('192.0.2.0/24 dev eth0 proto kernel scope link src '+network.interfaces[1].address.split('/')[0]);
   const route=/^ip route get (192\.0\.2\.10)$/.exec(cmd);
   if(route)return ok(`${network.route.target} dev ${network.route.dev} src ${network.interfaces.find(i=>i.name===network.route.dev).address.split('/')[0]}`);
   const name=/^getent (?:ahosts|ahostsv4|hosts) (app\.example\.invalid)$/.exec(cmd);
   if(name)return network.names.has(name[1])?ok(network.names.get(name[1])):observed(2);
  }
  return null;
 };
 const label=cpu?'CPU: '+cpu.cores+' cores · load '+cpu.load[0]:memory?'RAM available '+memory.availableMi+' MiB':disk?'Inodes '+disk.usedInodes+'/'+disk.inodes:network?'eth0 '+network.interfaces[1].state+' · '+network.interfaces[1].address:'Independent snapshot';
 return {read,label};
}
// A deliberately bounded checker for these two known configuration revisions:
// balance literal braces outside quotes, then require the reviewed content.
// This is not an implementation of the complete nginx configuration grammar.
function checkConfig(text){let depth=0,quote='',line=1;for(const ch of text){if(ch==='\n')line++;if(quote){if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;if(ch==='}'&&--depth<0)return {line,message:'unexpected "}"'};}if(depth!==0||quote)return {line,message:'unexpected end of file'};if(text!==reviewed)return {line:1,message:'configuration outside reviewed fixture'};return null;}
const configLog=problem=>`nginx: [emerg] ${problem.message} in ${configPath}:${problem.line}`;
function serviceSnapshot(step){
 const files=new Map([[configPath,step===6?damaged:reviewed],['nginx.conf.reviewed',reviewed],['nginx.conf.broken',damaged]]);
 let state=step===6?'failed':'inactive',loaded=null,validated=null;
 const logs=step===6?[configLog(checkConfig(damaged))]:[];
 const unrelated={ssh:'active',listener:'127.0.0.1:22'};
 function listener(){return state==='active'&&loaded===reviewed&&/\blisten 80;/.test(loaded);}
 function syntax(){const problem=checkConfig(files.get(configPath));return problem?observed(1,configLog(problem)+'\nnginx: configuration file '+configPath+' test failed'):ok('nginx: the configuration file '+configPath+' syntax is ok\nnginx: configuration file '+configPath+' test is successful');}
 function read(cmd){
  if(cmd===request)return listener()?ok('HTTP/1.1 200 OK\nContent-Type: text/html'):observed(7,'curl: (7) Failed to connect to 127.0.0.1 port 80');
  if(cmd==='ss -ltn')return ok('State   Recv-Q Send-Q Local Address:Port Peer Address:Port\nLISTEN  0      128    '+unrelated.listener+'      0.0.0.0:*'+(listener()?'\nLISTEN  0      128    0.0.0.0:80        0.0.0.0:*':''));
  if(cmd==='systemctl --failed --no-pager')return ok('  UNIT LOAD ACTIVE SUB DESCRIPTION\n'+(state==='failed'?'nginx.service loaded failed failed A high performance web server\n1 loaded units listed.':'0 loaded units listed.'));
  if(cmd===statusCommand||cmd==='systemctl status nginx --no-pager')return observed(state==='active'?0:3,'nginx.service - A high performance web server\n   Active: '+(state==='failed'?'failed (Result: exit-code)':state==='inactive'?'inactive (dead)':'active (running)'));
  if(cmd===activeCommand||cmd==='systemctl is-active nginx')return observed(state==='active'?0:3,state);
  if(cmd==='systemctl is-active ssh.service')return ok(unrelated.ssh);
  if(cmd===journalCommand||cmd==='journalctl -u nginx.service --no-pager')return ok(logs.slice(-10).join('\n'));
  if(cmd===syntaxCommand||cmd==='nginx -t')return syntax();
  const file=/^cat (\/etc\/nginx\/nginx\.conf|nginx\.conf\.(reviewed|broken))$/.exec(cmd);
  if(file)return ok(files.get(file[1]));
  return null;
 }
 function change(cmd,allow){
  if(![restoreCommand,restartCommand,startCommand].includes(cmd))return null;
  if(!allow)return refused();
  if(cmd===restoreCommand){if(step!==6||state!=='failed'||files.get(configPath)!==damaged||files.get('nginx.conf.reviewed')!==reviewed||files.get('nginx.conf.broken')!==damaged)return refused('The reviewed and preserved revisions must match the prepared fixture.');files.set(configPath,files.get('nginx.conf.reviewed'));validated=null;return ok();}
  if((cmd===restartCommand&&(step!==6||state!=='failed'))||(cmd===startCommand&&(step!==7||state!=='inactive'))||validated!==files.get(configPath)||checkConfig(files.get(configPath)))return refused('Validate the current reviewed configuration before applying the targeted repair.');
  loaded=files.get(configPath);state='active';logs.push('systemd: Started nginx.service');return ok();
 }
 function record(cmd,result){if(cmd===syntaxCommand)validated=result.code===0?files.get(configPath):null;}
 function verify(){return state==='active'&&listener()&&files.get(configPath)===reviewed&&files.get('nginx.conf.reviewed')===reviewed&&files.get('nginx.conf.broken')===damaged&&unrelated.ssh==='active'&&unrelated.listener==='127.0.0.1:22';}
 return {read,change,record,verify,label:()=>`Nginx ${state} · ${checkConfig(files.get(configPath))?'invalid config':'valid config'} · port 80 ${listener()?'listening':'closed'}`};
}
export function createTroubleshootingLab(step,goal,commands=plans[step-1]){
 if(!Number.isInteger(step)||step<1||step>plans.length||JSON.stringify(commands)!==JSON.stringify(plans[step-1]))throw new RangeError('Unknown troubleshooting exercise plan');
 const plan=Object.freeze([...commands]),metrics=metricSnapshot(step),service=[1,6,7].includes(step)?serviceSnapshot(step):null;
 let cursor=0;
 const complete=()=>cursor===plan.length&&(step<6||service.verify());
 const status=()=>['Virtual troubleshooting','Completed '+cursor+'/'+plan.length,complete()?'Verified':'Awaiting next check',service?service.label():metrics.label];
 return {goal:goal+' Commands operate on a virtual fixture only.',commands:plan,status,run(input){
  const cmd=String(input??'').trim(),expected=plan[cursor],allow=!complete()&&cmd===expected;
  if(cmd==='help')return {...ok(plan.join('\n')),solved:false};
  let result=metrics.read(cmd)??service?.read(cmd)??service?.change(cmd,allow);
  if(!result)return {code:127,out:'',err:'This exercise supports only the listed safe virtual commands and read-only evidence.',hint:'No host command is executed.',solved:false};
  if(!allow)return {...result,solved:false,hint:complete()?'Read-only verification; reset for a new snapshot.':'Exploratory read or blocked action. Next: '+expected};
  // Expected nonzero statuses are themselves evidence. Mutation refusals never
  // count, and a current-revision validation must be observed before restart.
  const requiredFailure=step===1&&cursor===0?7:step===5&&cursor===2?2:step===6&&cursor===0?7:step===6&&cursor===1?3:step===6&&cursor===3?1:step===7&&cursor===0?7:step===7&&cursor===2?3:0;
  if(result.code!==requiredFailure||result.err)return {...result,solved:false,hint:'The virtual state does not meet this checkpoint.'};
  service?.record(cmd,result);cursor++;
  return {...result,solved:complete(),hint:result.code?'Observed expected nonzero status. Continue the exercise.':''};
 }};
}
