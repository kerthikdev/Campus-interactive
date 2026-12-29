// A deterministic teaching controller with fictional hosts and resources.
// Commands below are parsed as constrained tokens; no host shell, network,
// Ansible process, systemd, credentials or real filesystem is ever accessed.
const DEST='/tmp/lesson-demo';
const inventory=[
 {name:'web-a',address:'192.0.2.10',groups:['web']},
 {name:'web-b',address:'192.0.2.11',groups:['web']},
];
const site={hosts:'web',gatherFacts:true,tasks:[{module:'ansible.builtin.file',path:DEST,state:'directory'}]};
const script={path:'./maintenance.sh',target:DEST,syntaxValid:true,body:[
 '#!/usr/bin/env bash','set -euo pipefail','target=/tmp/lesson-demo',
 'if [[ -d "$target" ]]; then','  echo "directory already present; no change needed"',
 'else','  mkdir -- "$target"','  echo "directory created"','fi',
]};
const maintainedConfig={path:'/etc/lesson/demo.conf',text:'enabled=true'};
const maintainedTemplate={path:'/etc/lesson/limits.conf',text:'workers=2'};
const handlerExample={hosts:'web',gatherFacts:true,tasks:[maintainedConfig,maintainedTemplate].map(f=>({...f,notify:'Reload lesson'})),handlers:[{name:'Reload lesson',action:'reload lesson-demo.service'}]};
const ok=(out='')=>({code:0,out}),err=(text,code=2)=>({code,err:text});
function fixture(n){
 const hosts=new Map(inventory.map(h=>[h.name,{...h,reachable:true,python:true,resources:new Map(n===5?[]:[[DEST,{type:'directory'}]]),service:{reloads:0}}]));
 // The shell script's local virtual directory is distinct from every managed host.
 return {hosts,local:new Map([[DEST,{type:'directory'}]]),syntaxChecked:false,scriptChecked:false,scriptRuns:0,
  timer:{next:'12:00',left:'10min',last:'11:00',passed:'50min',unit:'maintenance.timer',activates:'maintenance.service'},
  journal:[{unit:'maintenance.service',time:'Dec 25 11:00:00',source:'maintenance[420]',message:'already present'},
   {unit:'maintenance.service',time:'Dec 25 11:00:00',source:'systemd[1]',message:'Finished maintenance.service'}]};
}
function select(F,pattern){
 const terms=pattern.split(':');
 if(terms.length>2||terms.some(t=>!['web','all','web-a','web-b','ungrouped'].includes(t)))return null;
 return [...F.hosts.values()].filter(h=>terms.some(t=>t==='all'||t===h.name||h.groups.includes(t)));
}
function listed(hosts){return '  hosts ('+hosts.length+'):'+hosts.map(h=>'\n    '+h.name).join('');}
function siteYaml(p){return ['- hosts: '+p.hosts,'  tasks:',...p.tasks.flatMap(t=>['    - '+t.module+':','        path: '+t.path,'        state: '+t.state])].join('\n');}
function handlerYaml(){
 return ['- hosts: '+handlerExample.hosts,'  tasks:',...handlerExample.tasks.flatMap(t=>['    - ansible.builtin.copy:','        dest: '+t.path,'        content: "'+t.text+'"','      notify: '+t.notify]),
  '  handlers:','    - name: Reload lesson','      ansible.builtin.service:','        name: lesson-demo','        state: reloaded'].join('\n');
}
function fileInfo(H,path){
 const f=H.resources.get(path);
 return {changed:false,stat:{exists:Boolean(f),isdir:f?.type==='directory'}};
}
function resultLine(h,r){return h.name+' : ok='+r.ok+' changed='+r.changed+' unreachable='+r.unreachable+' failed='+r.failed;}
function previewTask(H,t,apply){
 const current=H.resources.get(t.path);
 if(t.module==='ansible.builtin.file'){
   if(current&&current.type!=='directory')return {failed:true,changed:false};
   const changed=!current;if(apply&&changed)H.resources.set(t.path,{type:'directory'});return {changed};
 }
 const changed=current?.type!=='file'||current?.content!==t.text;
 if(apply&&changed)H.resources.set(t.path,{type:'file',content:t.text});
 return {changed};
}
function playbook(F,p,hosts,mode){
 // The model executes a fact task and the reviewed desired-state tasks only.
 // Check mode uses per-host state without changing it or handler counters.
 const apply=mode==='apply',rows=[];
 for(const h of hosts){
   const r={ok:0,changed:0,unreachable:0,failed:0};
   if(!h.reachable)r.unreachable++;
   else if(!h.python)r.failed++;
   else{
     if(p.gatherFacts)r.ok++;
     const notified=new Set();
     for(const task of p.tasks){
       const t=previewTask(h,task,apply);
       if(t.failed){r.failed++;break;}
       r.ok++;
       if(t.changed){r.changed++;if(task.notify)notified.add(task.notify);}
     }
     if(!r.failed)for(const handler of p.handlers||[])if(notified.has(handler.name)){
       // Deduplicate notifications from multiple changed tasks; handler runs at
       // end of play. Check mode projects but does not reload the service.
       r.ok++;r.changed++;
       if(apply)h.service.reloads++;
     }
   }
   rows.push(resultLine(h,r));
 }
 return ok('PLAY RECAP'+(rows.length?'\n'+rows.join('\n'):''));
}
function scriptRun(F){
 const current=F.local.get(script.target);
 if(current?.type==='directory'){F.scriptRuns++;return ok('directory already present; no change needed');}
 if(current)return err('Target exists but is not a directory.',1);
 F.local.set(script.target,{type:'directory'});F.scriptRuns++;return ok('directory created');
}
function execute(F,n,cmd,planned=false){
 if(cmd==='cat inventory.ini')return ok('[web]\n'+[...F.hosts.values()].map(h=>h.name+' ansible_host='+h.address).join('\n'));
 if(cmd==='cat site.yml')return ok(siteYaml(site));
 if(cmd==='cat handlers.yml')return ok(handlerYaml());
 if(cmd==='cat maintenance.sh'||cmd==='cat ./maintenance.sh')return ok(script.body.join('\n'));
 if(cmd==='ansible --version')return ok('ansible [core 2.17.0]\n  python version = 3.12.3');
 if(cmd==='ansible-inventory -i inventory.ini --graph'){
   return ok('@all:\n  |--@ungrouped:\n  |--@web:'+select(F,'web').map(h=>'\n  |  |--'+h.name).join(''));
 }
 if(cmd==='bash -n ./maintenance.sh'){
   if(!script.syntaxValid)return err('Virtual Bash syntax check failed.',2);
   if(planned)F.scriptChecked=true;return ok();
 }
 if(cmd==='bash ./maintenance.sh'){
   if(n!==2||!planned||!F.scriptChecked)return err('Run the reviewed script only at the guided execution checkpoint.');
   return scriptRun(F);
 }
 if(cmd==='systemctl list-timers --all'){
   const t=F.timer;return ok('NEXT LEFT LAST PASSED UNIT                  ACTIVATES\n'+[t.next,t.left,t.last,t.passed,t.unit,t.activates].join(' '));
 }
 if(cmd==='journalctl -u maintenance.service --no-pager'){
   return ok(F.journal.filter(e=>e.unit==='maintenance.service').map(e=>e.time+' lab '+e.source+': '+e.message).join('\n'));
 }
 if(cmd==='test -d /tmp/lesson-demo')return F.local.get(DEST)?.type==='directory'?ok():err('Directory is absent.',1);
 if(cmd==='lab-help')return ok("Virtual read-only exploration:\ncat inventory.ini\ncat site.yml\ncat maintenance.sh\nansible -i inventory.ini web-a --list-hosts\nansible -i inventory.ini web-a -m ansible.builtin.ping\nansible -i inventory.ini web-a -m ansible.builtin.stat -a 'path=/tmp/lesson-demo'\nansible-playbook -i inventory.ini site.yml --check\ncat handlers.yml\nansible-playbook -i inventory.ini handlers.yml --check\nOnly guided approved apply commands mutate fictional state.");
 const adHoc=cmd.match(/^ansible -i inventory\.ini ([a-z:-]+) (.+)$/);
 if(adHoc){
   const hosts=select(F,adHoc[1]);if(!hosts)return err('Unknown virtual inventory pattern.',1);
   const op=adHoc[2];
   if(op==='--list-hosts')return ok(listed(hosts));
   if(op==='-m ansible.builtin.ping'){
     return ok(hosts.map(h=>!h.reachable?h.name+' | UNREACHABLE':!h.python?h.name+' | FAILED':h.name+' | SUCCESS => '+JSON.stringify({changed:false,ping:'pong'}).replace(',"',', "').replaceAll('":','": ')).join('\n'));
   }
   if(op==="-m ansible.builtin.stat -a 'path=/tmp/lesson-demo'"){
     return ok(hosts.map(h=>h.name+' | SUCCESS => '+JSON.stringify(fileInfo(h,DEST))).join('\n'));
   }
   return err('Unsupported ad-hoc operation; no host or state changed.',127);
 }
 const pb=cmd.match(/^ansible-playbook -i inventory\.ini (site\.yml|handlers\.yml)(?: (--list-hosts|--syntax-check|--check))?(?: --limit (web-a|web-b))?$/);
 if(pb){
   const p=pb[1]==='site.yml'?site:handlerExample,mode=pb[2],limit=pb[3];
   const hosts=select(F,p.hosts).filter(h=>!limit||h.name===limit);
   if(mode==='--list-hosts')return ok('playbook: '+pb[1]+'\n  play #1 (web): web\tTAGS: []\n    pattern: [\'web\']\n    hosts ('+hosts.length+'):'+hosts.map(h=>'\n      '+h.name).join(''));
   if(mode==='--syntax-check'){
     if(planned&&p===site)F.syntaxChecked=true;
     return ok('playbook: '+pb[1]);
   }
   if(mode==='--check')return playbook(F,p,hosts,'check');
   if(p!==site||limit||!planned||!((n===5&&F.syntaxChecked)||n===6))return err('Apply is allowed only at the next guided checkpoint; no state changed.');
   return playbook(F,p,hosts,'apply');
 }
 return err('Unsupported virtual command; no host or state changed.',127);
}
export function createAutomationLab(number,goal,checks){
 if(number<1||number>6||!Array.isArray(checks))throw new RangeError('Unknown automation step.');
 const F=fixture(number);let next=0;
 const commands=checks.map(c=>c.command),solved=()=>next===checks.length;
 return {goal:'Virtual automation: '+goal+' All hosts are fictional. Try lab-help for safe read-only exploration.',commands,
 status:()=>['Virtual · automation',next?checks[next-1].badge:'Ready',next+'/'+checks.length+' checks'],
 run(input){
   const cmd=typeof input==='string'?input.trim():'',planned=!solved()&&cmd===commands[next];
   const result=execute(F,number,cmd,planned);
   if(result.code!==0)return {...result,solved:false,hint:!solved()?'Next: '+commands[next]:'Reset to repeat.'};
   if(planned)next++;
   return {...result,solved:planned&&solved(),hint:planned?(solved()?'All virtual checks complete.':'Evidence recorded. Continue with the next guided command.'):'Virtual read-only exploration; checklist unchanged.'};
 }};
}
