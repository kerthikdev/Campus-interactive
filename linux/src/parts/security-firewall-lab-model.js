// Defensive training model. No process, filesystem, socket, privilege or
// firewall API is invoked; every identity, policy and packet is fictional.
const ok = (out = '') => ({ code:0,out });
const fail = (code,err = '') => ({ code,err });
const unsupported = () => fail(127,'Command is outside the authorized virtual training scope.');

const STATUS = '/usr/bin/systemctl status nginx';
const VISUDO = '/usr/sbin/visudo -c';
const AVC = '/usr/sbin/ausearch -m AVC -ts recent';
const AA = '/usr/sbin/aa-status';
const JAIL = '/usr/bin/fail2ban-client status sshd';
const aliases = new Map([
 ['systemctl status nginx',STATUS],
 ['ausearch -m AVC -ts recent',AVC],
 ['aa-status',AA],
 ['fail2ban-client status sshd',JAIL],
]);

function securityHost(step) {
 const role = step>=2 && step<=5 ? 'auditor' : 'alex';
 const rules = step===2 ? [STATUS,VISUDO] : step===3 ? [STATUS,AVC] :
   step===4 ? [STATUS,AA] : step===5 ? [STATUS,JAIL] : [STATUS];
 const services = new Map([['nginx',{active:true,pid:912}],['httpd',{active:true,pid:731}],
   ['apparmor',{active:true}],['fail2ban',{active:true}]]);
 // The operator/auditor can inspect a single delegated task. Syntax validation
 // is not file editing; the modeled sudoers data never changes.
 const policyFiles = [
   {path:'/etc/sudoers',lines:['root ALL=(ALL:ALL) ALL']},
   {path:'/etc/sudoers.d/campus',lines:rules.map(rule=>role+' ALL=(root) '+rule)},
 ];
 const packageRecord = {name:'openssl',installed:'3.0.15',candidate:'3.0.16',suite:'stable-security',arch:'amd64'};
 const selinux = {
   mode:'Enforcing',enabled:true,domain:'httpd_t',
   actual:new Map([['/var/www/html/index.html','default_t']]),
   expected:new Map([['/var/www/html/index.html','httpd_sys_content_t']]),
   readTypes:new Set(['httpd_sys_content_t']),
 };
 const apparmor = {loaded:true,profiles:new Map([
   ['/usr/sbin/nginx',{mode:'enforce',readPaths:new Set(['/var/www/html/index.html'])}],
 ])};
 const pendingFailures = [
   {source:'192.0.2.41',user:'invalid user',time:'09:27'},
   {source:'192.0.2.41',user:'invalid user',time:'09:28'},
   {source:'192.0.2.41',user:'invalid user',time:'09:30'},
 ];
 const jail = {name:'sshd',enabled:true,pending:pendingFailures,banned:new Set(['192.0.2.40'])};
 const fullContext = type => 'system_u:object_r:'+type+':s0';
 const avcEvents = [];
 for(const [path,type] of selinux.actual) {
   if(!selinux.readTypes.has(type)) avcEvents.push({operation:'read',program:'httpd',path,type,blocked:selinux.mode==='Enforcing'});
 }
 const apparmorEvents=[];
 const profile='/usr/sbin/nginx',privatePath='/srv/private.txt';
 const nginxProfile=apparmor.profiles.get(profile);
 if(nginxProfile&&!nginxProfile.readPaths.has(privatePath))
   apparmorEvents.push({profile,path:privatePath,operation:'open',blocked:nginxProfile.mode==='enforce'});
 const listRights = () => ok('User '+role+' may run the following commands on web01:\n'+rules.map(rule=>'    (root) '+rule).join('\n'));
 const allowed = command => rules.includes(aliases.get(command)??command);
 const serviceStatus = name => {
   const service=services.get(name);
   return service?.active ? ok('active') : fail(3,'inactive');
 };
 function sudo(cmd) {
   if(cmd==='sudo -l') return listRights();
   if(!cmd.startsWith('sudo ')) return null;
   const request=cmd.slice(5),canonical=aliases.get(request)??request;
   if(!allowed(request)) return unsupported();
   if(canonical===STATUS){
     const service=services.get('nginx');
     return ok('nginx.service - Web server\n   Active: '+(service.active?'active (running)':'inactive')+'\n Main PID: '+service.pid);
   }
   if(canonical===VISUDO) {
     // Check the small, typed policy fixture. Only known exact role grants
     // are accepted by this validator; it does not emulate generic sudoers.
     const valid = policyFiles[0].lines[0]==='root ALL=(ALL:ALL) ALL' &&
       policyFiles[1].lines.length===rules.length &&
       policyFiles[1].lines.every((line,i)=>line===role+' ALL=(root) '+rules[i]);
     return valid ? ok(policyFiles.map(file=>file.path+': parsed OK').join('\n')) : fail(1,'Virtual sudoers fixture did not parse.');
   }
   if(canonical===AVC) return ok(avcEvents.map(event=>'type=AVC avc: '+(event.blocked?'denied':'granted')+
     ' { '+event.operation+' } comm="'+event.program+'"\ntcontext='+fullContext(event.type)).join('\n'));
   if(canonical===AA) {
     const enforced=[...apparmor.profiles].filter(([,p])=>p.mode==='enforce');
     return ok((apparmor.loaded?'apparmor module is loaded.':'apparmor module is not loaded.')+
       '\n'+enforced.length+' profiles are in enforce mode.\n'+enforced.map(([path])=>'   '+path).join('\n'));
   }
   if(canonical===JAIL) return ok('Status for the jail: '+jail.name+
     '\nCurrently failed: '+jail.pending.length+'\nCurrently banned: '+jail.banned.size+
     '\nBanned IP list: '+[...jail.banned].join(' '));
   return unsupported();
 }
 function execute(cmd) {
   const result=sudo(cmd);
   if(result!==null)return result;
   if(cmd==='apt list --upgradable'&&step===1) {
     const p=packageRecord;
     return p.installed===p.candidate?ok(''):ok(p.name+'/'+p.suite+' '+p.candidate+' '+p.arch+' [upgradable]');
   }
   if(cmd==='apt-cache policy openssl'&&step===1)return ok('openssl:\n  Installed: '+packageRecord.installed+'\n  Candidate: '+packageRecord.candidate);
   if(step===3) {
     if(cmd==='getenforce')return ok(selinux.mode);
     if(cmd==='sestatus')return ok('SELinux status: '+(selinux.enabled?'enabled':'disabled')+'\nCurrent mode: '+selinux.mode.toLowerCase());
     if(cmd==='ls -Z /var/www/html'||cmd==='ls -Z /var/www/html/index.html')
       return ok(fullContext(selinux.actual.get('/var/www/html/index.html'))+' index.html');
     if(cmd==='matchpathcon /var/www/html/index.html')
       return ok('/var/www/html/index.html '+fullContext(selinux.expected.get('/var/www/html/index.html')));
     if(cmd==='systemctl is-active httpd')return serviceStatus('httpd');
   }
   if(step===4) {
     if(cmd==='journalctl -k --no-pager')return ok(apparmorEvents.map(event=>'apparmor="'+(event.blocked?'DENIED':'ALLOWED')+
       '" operation="'+event.operation+'"\nprofile="'+event.profile+'" name="'+event.path+'"').join('\n'));
     if(cmd==='systemctl is-active apparmor')return serviceStatus('apparmor');
     if(cmd==='cat /sys/module/apparmor/parameters/enabled')return ok(apparmor.loaded?'Y':'N');
   }
   if(step===5) {
     if(cmd==='journalctl -u ssh.service -p warning --no-pager')
       return ok(jail.pending.length?'sshd: Authentication failure for '+jail.pending.at(-1).user:'');
     if(cmd==='journalctl -u ssh.service -p warning -n 3 --no-pager')
       return ok(jail.pending.map(e=>'Nov 25 '+e.time+' web01 sshd: Authentication failure from '+e.source).join('\n'));
     if(cmd==='systemctl is-active fail2ban')return serviceStatus('fail2ban');
   }
   if(step===6&&cmd==='journalctl -p warning --no-pager')return ok(pendingFailures.length?'sshd: Authentication failure':'');
   if(cmd==='systemctl is-active nginx')return serviceStatus('nginx');
   return null;
 }
 return {execute,canMutate:()=>false,status:()=>{
   if(step===3)return 'SELinux '+selinux.mode.toLowerCase()+' · '+selinux.actual.get('/var/www/html/index.html');
   if(step===4)return 'AppArmor '+(apparmor.loaded?'loaded':'disabled')+' · nginx '+nginxProfile.mode;
   if(step===5)return 'sshd jail · '+jail.pending.length+' failed · '+jail.banned.size+' banned';
   return 'Role: '+role+' · '+rules.length+' exact grant'+(rules.length===1?'':'s');
 },
 exploration:step===3?'Try matchpathcon /var/www/html/index.html.':step===4?'Try systemctl is-active apparmor.':step===5?'Try systemctl is-active fail2ban.':'Try sudo /usr/bin/systemctl status nginx.'};
}

const DOC_PREFIXES = ['192.0.2.','198.51.100.','203.0.113.'];
const ADMIN_NET = '192.0.2.0/24';
const management = source => source.startsWith('192.0.2.');
const validSource = ip => DOC_PREFIXES.some(prefix=>ip.startsWith(prefix)&&/^(0|[1-9][0-9]{0,2})$/.test(ip.slice(prefix.length))&&Number(ip.slice(prefix.length))<=255);

function firewallHost(step) {
 const kind = step===2||step===5?'firewalld':step===3?'ufw':'nftables';
 const live = new Set(step===5?['ssh','https']:['ssh']);
 const saved = new Set(live);
 const zone = {name:'public',interface:'ens33'};
 const ufw = {enabled:false,defaultInbound:'drop',rules:[]};
 const nft = {table:'campus',family:'inet',chain:'input',hook:'input',policy:'drop',
   rules:[{states:['established','related'],verdict:'accept'},{protocol:'tcp',port:443,verdict:'accept'}]};
 // A separate candidate includes a narrowly scoped management rule. A
 // configuration check validates its modeled structure without applying it.
 const candidate={...nft,rules:[...nft.rules,{protocol:'tcp',port:22,source:ADMIN_NET,verdict:'accept'}]};
 const listeners = new Set(kind==='nftables'?['tcp:443']:['tcp:22','tcp:443']);
 const serviceNames = {ssh:'tcp:22',https:'tcp:443'};
 const mutationCommands=new Set([
   'sudo firewall-cmd --zone=public --add-service=https',
   'sudo firewall-cmd --permanent --zone=public --add-service=https',
   'sudo firewall-cmd --reload',
   'sudo ufw allow from 192.0.2.0/24 to any port 22 proto tcp',
   'sudo ufw enable',
 ]);
 function ruleLines(config) {
   const rows=['table '+config.family+' '+config.table+' {',' chain '+config.chain+' {',
     '  type filter hook '+config.hook+' priority filter; policy '+config.policy+';'];
   for(const r of config.rules) rows.push(r.states?'  ct state '+r.states.join(',')+' '+r.verdict:
      '  '+(r.source?'ip saddr '+r.source+' ':'')+r.protocol+' dport '+r.port+' '+r.verdict);
   return [...rows,' }','}'].join('\n');
 }
 function validCandidate(config) {
   return config.family==='inet'&&config.hook==='input'&&config.chain==='input'&&config.policy==='drop'&&
     config.rules.every(r=>r.verdict==='accept'&&(r.states?r.states.every(x=>['established','related'].includes(x)):
       r.protocol==='tcp'&&Number.isInteger(r.port)&&r.port>=1&&r.port<=65535&&(!r.source||r.source===ADMIN_NET)));
 }
 function verdict(packet) {
   const service=packet.protocol+':'+packet.port;
   if(kind==='firewalld'&&packet.state!=='new')return 'accept';
   if(kind==='firewalld')return [...live].some(name=>serviceNames[name]===service)?'accept':'drop';
   if(kind==='ufw') {
     if(!ufw.enabled||packet.state!=='new')return 'accept';
     const matched=ufw.rules.find(r=>r.protocol===packet.protocol&&r.port===packet.port&&
       (!r.source||management(packet.source)));
     return matched?.verdict??ufw.defaultInbound;
   }
   // nftables evaluates the ordered rule list and then the base-chain policy.
   const matched=nft.rules.find(r=>r.states?r.states.includes(packet.state):
     r.protocol===packet.protocol&&r.port===packet.port&&(!r.source||management(packet.source)));
   return matched?.verdict??nft.policy;
 }
 function probe(cmd) {
   const match=/^lab-probe ([0-9.]+) (tcp|udp) ([0-9]{1,5})(?: (new|established|related))?$/.exec(cmd);
   if(!match)return null;
   const [,source,protocol,raw,state='new']=match,port=Number(raw);
   if(!validSource(source)||port<1||port>65535)return unsupported();
   const policy=verdict({source,protocol,port,state}), listening=listeners.has(protocol+':'+port);
   const prefix='Virtual input: '+source+' '+protocol+' '+port+' ('+state+')\nFilter verdict: '+policy.toUpperCase();
   // Established/related packets describe filtering, not a fresh connection.
   if(state!=='new')return {code:policy==='accept'?0:1,out:prefix+'\nExisting-flow packet filter check; no new connection tested.'};
   if(policy==='drop')return {code:1,out:prefix+'\nVirtual result: blocked by firewall'};
   if(!listening)return {code:1,out:prefix+'\nListener: absent\nVirtual result: no listening service'};
   return ok(prefix+'\nListener: present\nVirtual result: reachable at modeled host boundary');
 }
 function ufwStatus(numbered=false) {
   if(!ufw.enabled)return ok('Status: inactive');
   return ok('Status: active'+ufw.rules.map((r,i)=>'\n'+(numbered?'[ '+(i+1)+'] ':'')+r.port+'/'+r.protocol+
     ' ALLOW IN '+r.source).join(''));
 }
 function execute(cmd) {
   const check=probe(cmd);
   if(check!==null)return check;
   if(cmd==='ss -ltn'&&kind==='nftables')return ok('State  Recv-Q Send-Q Local Address:Port\n'+
     [...listeners].filter(item=>item.startsWith('tcp:')).map(item=>'LISTEN 0      128    0.0.0.0:'+item.split(':')[1]).join('\n'));
   if(kind==='firewalld'){
     if(cmd==='firewall-cmd --get-active-zones')return ok(zone.name+'\n  interfaces: '+zone.interface);
     if(cmd==='sudo firewall-cmd --zone=public --add-service=https'){live.add('https');return ok('success');}
     if(cmd==='sudo firewall-cmd --permanent --zone=public --add-service=https'){saved.add('https');return ok('success');}
     if(cmd==='sudo firewall-cmd --reload'){live.clear();for(const name of saved)live.add(name);return ok('success');}
     if(cmd==='firewall-cmd --zone=public --list-services')return ok([...live].join(' '));
     if(cmd==='firewall-cmd --permanent --zone=public --list-services')return ok([...saved].join(' '));
     const query=/^firewall-cmd (?:--permanent )?--zone=public --query-service=(ssh|https)$/.exec(cmd);
     if(query){const exists=(cmd.includes('--permanent')?saved:live).has(query[1]);return {code:exists?0:1,out:exists?'yes':'no'};}
   }
   if(kind==='ufw'){
     if(cmd==='sudo ufw status')return ufwStatus();
     if(cmd==='sudo ufw status numbered')return ufwStatus(true);
     if(cmd==='sudo ufw allow from 192.0.2.0/24 to any port 22 proto tcp'){
       if(!ufw.rules.length)ufw.rules.push({source:ADMIN_NET,protocol:'tcp',port:22,verdict:'accept'});
       return ok('Rule added');
     }
     if(cmd==='sudo ufw enable'){
       if(!ufw.rules.some(r=>r.source===ADMIN_NET&&r.protocol==='tcp'&&r.port===22&&r.verdict==='accept'))
         return fail(1,'The virtual management scope must be prepared before activation.');
       ufw.enabled=true;
       return ok('Firewall is active and enabled on system startup');
     }
   }
   if(kind==='nftables'){
     if(cmd==='sudo nft list ruleset'||cmd==='sudo nft list chain inet campus input')return ok(ruleLines(nft));
     if(step===4&&cmd==='cat /etc/nftables.conf')return ok(ruleLines(candidate));
     if(step===4&&cmd==='sudo nft -c -f /etc/nftables.conf')
       return validCandidate(candidate)?ok():fail(1,'Virtual candidate validation failed.');
   }
   return null;
 }
 // Required final reads establish real model state. Reachability remains a
 // separate virtual-host-boundary check, not proof of an external network path.
 function verifies(cmd) {
   if(kind==='ufw'&&cmd==='sudo ufw status numbered')return ufw.enabled&&
     verdict({source:'192.0.2.10',protocol:'tcp',port:22,state:'new'})==='accept'&&
     verdict({source:'198.51.100.10',protocol:'tcp',port:22,state:'new'})==='drop'&&listeners.has('tcp:22');
   if(kind==='firewalld'&&cmd==='firewall-cmd --permanent --zone=public --list-services')
     return saved.has('ssh')&&saved.has('https');
   if(kind==='firewalld'&&cmd==='firewall-cmd --zone=public --list-services')
     return live.has('ssh')&&live.has('https');
   return true;
 }
 return {execute,verifies,canMutate:cmd=>mutationCommands.has(cmd),status:()=>{
   if(kind==='firewalld')return 'Live: '+[...live].join(' ')+' | Saved: '+[...saved].join(' ');
   if(kind==='ufw')return ufw.enabled?'Firewall active':ufw.rules.length?'Management rule ready':'Firewall inactive';
   return 'nft input · default '+nft.policy+' · '+nft.rules.length+' rules';
 },
 exploration:kind==='ufw'?'Try lab-probe 192.0.2.10 tcp 22 and lab-probe 198.51.100.10 tcp 22.':
   kind==='firewalld'?'Try lab-probe 192.0.2.10 tcp 443; query live and permanent HTTPS separately.':
   'Try lab-probe 192.0.2.10 tcp 443 or lab-probe 192.0.2.10 udp 443. The probe models filtering and local listener only.'};
}

export function createSecurityFirewallLab(id,number,goal,commands) {
 const host=id==='security'?securityHost(number):firewallHost(number);
 let next=0;
 const done=()=>next===commands.length;
 const hint=()=>done()?'All required checks recorded. Reset to repeat.':'Next: '+commands[next];
 function run(raw) {
   const cmd=String(raw??'').trim();
   if(cmd.length>200||/[\r\n\0]/.test(cmd))return {...unsupported(),solved:false,hint:hint()};
   const expected=commands[next],known=commands.includes(cmd),prior=commands.slice(0,next).includes(cmd);
   if(cmd!==expected&&known&&!prior)return {code:1,err:'Prerequisite evidence is missing.',solved:false,hint:hint()};
   if(cmd!==expected&&host.canMutate(cmd))return {code:known?1:127,err:'Only the next approved virtual change may run.',solved:false,hint:hint()};
   const result=host.execute(cmd);
   if(result===null)return {...unsupported(),solved:false,hint:hint()};
   if(result.code!==0)return {...result,solved:false,hint:hint()};
   if(cmd===expected) {
     if(host.verifies&&!host.verifies(cmd))return {...result,code:1,err:'Required virtual policy or listener evidence is missing.',solved:false,hint:hint()};
     next++;
     return {...result,solved:done(),hint:hint()};
   }
   return {...result,solved:known&&done(),hint:'Read-only virtual result; checklist progress unchanged.'};
 }
 return {goal:goal+' Virtual simulation. Extra queries never advance progress. '+host.exploration,
   commands:[...commands],status:()=>['Virtual web01',next+' / '+commands.length+' verified',host.status()],run};
}
