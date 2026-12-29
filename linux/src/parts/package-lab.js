import {createShell} from '../shell/engine.js';

const update='sudo apt update';
const policy='apt-cache policy nginx';
const deps='apt show nginx';
const install='sudo apt-get install -y nginx';
const preview='apt-get -s install nginx';
const remove='sudo apt-get remove -y nginx';
const removePreview='apt-get -s remove nginx';
const purge='sudo apt-get purge -y nginx-common';
const purgePreview='apt-get -s purge nginx-common';
const owner='dpkg -S /usr/sbin/nginx';
const curl='curl -I http://localhost/bulletin.pdf';
const hold='sudo apt-mark hold nginx';
const unhold='sudo apt-mark unhold nginx';
const holds='apt-mark showhold';
const upgradePreview='apt-get -s upgrade';
const upgrade='sudo apt-get upgrade -y';
const patchPreview='apt-get -s install --only-upgrade nginx';
const patch='sudo apt-get install --only-upgrade -y nginx';
const version="dpkg-query -W -f='${Version}\\n' nginx";
const file='/var/www/html/bulletin.pdf';
const backup='/home/alex/bulletin-backup.pdf';
const diff='diff -q '+file+' ~/bulletin-backup.pdf';
const configPath='/etc/nginx/nginx.conf';
const old='1.24.0-2ubuntu6',latest='1.24.0-2ubuntu7';
const curlOld='8.5.0-2ubuntu10',curlLatest='8.5.0-2ubuntu10.6';
const pending='apt list --upgradable';
const rockyPreview='sudo dnf --assumeno install nginx';
const rockyInstall='sudo dnf install -y nginx';
const disable='sudo systemctl disable --now nginx';
const syntax='sudo nginx -t';
const steps=[
 ['Confirm this is the staging host, inspect the staged APT catalog, and identify a candidate and dependencies without installation.', ['hostname',policy,deps,'apt-cache depends nginx']],
 ['Compare the stale cache with the signed repository configuration, refresh, then check the candidate again.', [policy,'cat /etc/apt/sources.list.d/ubuntu.sources',update,policy]],
 ['Refresh the index, inspect pending updates and a dry run, apply that same approved upgrade, then confirm the new list.',[update,pending,upgradePreview,upgrade,pending]],
 ['Inspect the candidate, preview dependencies without installing, apply the installation and check ownership, service state and HTTP.',[policy,preview,install,owner,'systemctl is-active nginx',curl]],
 ['Hold nginx temporarily, check its policy and hold list, release it and confirm the installed version is unchanged.',[hold,holds,policy,unhold,holds,version]],
 ['Verify backup, review and remove nginx, identify which package owns retained configuration, review and purge only that package, then recheck both files.',[diff,'dpkg -L nginx',removePreview,remove,'dpkg -S /etc/nginx/nginx.conf',purgePreview,purge,diff]],
 ['Inspect Rocky repository, decline the proposed DNF transaction for review, install nginx, confirm RPM ownership and list its files.', ['dnf info nginx',rockyPreview,rockyInstall,'rpm -qf /usr/sbin/nginx','rpm -ql nginx']],
 ['Check nginx and PDF before patching; refresh, preview the approved nginx-only change, apply, query new version, validate syntax and recheck the same PDF.',[policy,curl,update,patchPreview,patch,version,syntax,curl]],
 null,
 ['Retire only nginx on staging. Verify independent backup, identify ownership, review removal, disable service, remove package and verify absence and retained files.',[diff,owner,removePreview,disable,remove,'which nginx',policy,diff]],
];

// A deliberately finite Python/npm exercise: no actual package manager runs.
function projectLab(){
 const commands=['python3 -m venv .venv','.venv/bin/python -m pip install -r requirements.txt','.venv/bin/python -m pip check','npm ci','npm run build'];
 let env=false,installed=false,checked=false,modules=false,built=false;
 return {
  goal:'Prepare the isolated proofreader and check its dependencies. Build the Node website from its lockfile. Both project directories are virtual.',
  commands,status:()=>[env?'.venv ready':'No .venv',checked?'Checked':installed?'Installed':'No library',built?'Built':modules?'Modules ready':'No modules'],
  run(command){
   const i=commands.indexOf(command.trim());
   if(i<0)return {code:127,err:'Only the five listed commands exist in this project simulation.',solved:false};
   if([1,2].includes(i)&&!env)return {code:127,err:'.venv/bin/python: No such file or directory',solved:false};
   if(i===4&&!modules)return {code:1,err:'Missing build dependencies. Install from the lockfile first.',solved:false};
   if(i===0){env=true;installed=false;checked=false;}
   if(i===1){installed=true;checked=false;}
   if(i===2)checked=installed;
   if(i===3){modules=true;built=false;}
   if(i===4)built=true;
   const out=['Environment ready','Installed markdown-it-py',checked?'No broken requirements found.':'No broken requirements, but the project library is still missing.','Locked dependencies installed','Build complete'][i];
   return {code:0,out,solved:checked&&built};
  }
 };
}
const mutationScopes={
 [upgrade]:['curl','openssl'],[install]:['nginx','nginx-common'],[patch]:['nginx','nginx-common'],
 [remove]:['nginx'],[purge]:['nginx-common'],[rockyInstall]:['nginx','nginx-filesystem'],[hold]:['nginx'],[unhold]:['nginx'],
};
const plannedMutations=new Set([...Object.keys(mutationScopes),update,disable]);
const pdfOK=r=>r.code===0&&/HTTP\/1\.1 200 OK/.test(r.out??'')&&/Content-Type: application\/pdf/i.test(r.out??'');
const contains=(result,text)=>result.code===0&&(result.out??'').includes(text);
const keysChanged=(before,after)=>[...new Set([...Object.keys(before),...Object.keys(after)])].filter(key=>JSON.stringify(before[key])!==JSON.stringify(after[key]));

export function packageLab(step){
 if(step===9)return projectLab();
 const [goal,commands]=steps[step-1];
 const installed=[5,6,8,10].includes(step);
 const installedVersion=[5,8].includes(step)?old:latest;
 const seeds=installed?{'nginx':installedVersion,'nginx-common':installedVersion}:{};
 if([3,8].includes(step))seeds.curl=curlOld;
 if(step===3)seeds.openssl='3.0.13-0ubuntu3.3';
 const shell=createShell({fixtures:{
  packageManager:{family:step===7?'rpm':'deb',index:![2,3,8].includes(step),automatic:installed?['nginx-common']:[]},
  packages:seeds,
  systemd:{checkNginxConfig:true},
  endpoints:{localhost:{address:'127.0.0.1',unit:'nginx.service',paths:{'/bulletin.pdf':{document:file,contentType:'application/pdf'}}}},
  files:{'/etc/hostname':[step===7?'stage-rocky\n':'stage-01\n','root'],[file]:['Campus bulletin\n','alex'],'/home/alex/bulletin-backup.pdf':['Campus bulletin\n','alex']},
 }});
 const s=shell.state;
 if(installed)shell.run('sudo systemctl enable --now nginx');
 const config=()=>shell.inspect(configPath)?.content;
 const fingerprint=path=>{const f=shell.inspect(path);return f?[f.content,f.mode,f.owner,f.group].join('|'):undefined;};
 const originalFile=fingerprint(file),originalBackup=fingerprint(backup),originalHost=fingerprint('/etc/hostname'),
  originalSources=fingerprint('/etc/apt/sources.list.d/ubuntu.sources'),initialConfig=config();
 const pkgSnapshot=()=>structuredClone(s.packages);
 const stateSnapshot=()=>structuredClone(s.packageStatus);
 const holdSnapshot=()=>structuredClone(s.packageHolds);
 const otherUnits=()=>Object.fromEntries(Object.entries(s.units).filter(([name])=>name!=='nginx.service').map(([name,value])=>[name,[Boolean(value.active),Boolean(value.enabled)]]));
 const initialUnits=otherUnits();
 let next=0,protectedDamage=false,scopeDamage=false;
 const history=new Map();
 function evidence(i,cmd,result){
  if(step===1)return i===0?contains(result,'stage-01'):i===1?contains(result,'Installed: (none)')&&contains(result,'Candidate: '+latest):contains(result,'nginx-common')&&!s.packages.nginx;
  if(step===2)return i===0?contains(result,'Candidate: (none)')&&!s.packageIndex:i===1?contains(result,'Components: main')&&contains(result,'Signed-By:'):i===2?result.code===0&&s.packageIndex:contains(result,'Candidate: '+latest)&&!s.packages.nginx;
  if(step===3)return i===0?result.code===0&&s.packages.curl===curlOld:i===1?contains(result,'curl')&&contains(result,'openssl')&&s.packages.curl===curlOld:i===2?contains(result,'Inst curl')&&contains(result,'Inst openssl')&&s.packages.curl===curlOld:i===3?result.code===0&&s.packages.curl===curlLatest&&s.packages.openssl==='3.0.13-0ubuntu3.4':result.code===0&&!/curl|openssl/.test(result.out??'');
  if(step===4)return i===0?contains(result,'Installed: (none)')&&contains(result,'Candidate: '+latest):i===1?contains(result,'Inst nginx-common')&&contains(result,'Inst nginx ')&&!s.packages.nginx:i===2?result.code===0&&s.packages.nginx===latest:i===3?contains(result,'nginx: /usr/sbin/nginx'):i===4?result.out==='active'&&result.code===0:pdfOK(result);
  if(step===5)return i===0?result.code===0&&s.packageHolds.nginx:i===1?contains(result,'nginx')&&s.packageHolds.nginx:i===2?contains(result,'Installed: '+old)&&contains(result,'Candidate: '+latest)&&s.packageHolds.nginx:i===3?result.code===0&&!s.packageHolds.nginx:i===4?result.code===0&&!(result.out??'').includes('nginx'):result.code===0&&result.out===old;
  if(step===6)return i===0?result.code===0&&Boolean(s.packages.nginx):i===1?contains(result,'/usr/sbin/nginx'):i===2?contains(result,'Remv nginx')&&Boolean(s.packages.nginx):i===3?result.code===0&&!s.packages.nginx&&Boolean(s.packages['nginx-common']):i===4?contains(result,'nginx-common: /etc/nginx/nginx.conf'):i===5?contains(result,'Remv nginx-common')&&Boolean(config()):i===6?result.code===0&&!s.packages['nginx-common']&&!config():result.code===0;
  if(step===7)return i===0?contains(result,'Name         : nginx'):i===1?result.code===1&&/Operation aborted/.test(result.out??'')&&!s.packages.nginx:i===2?result.code===0&&Boolean(s.packages.nginx):i===3?contains(result,'nginx-'):contains(result,'/usr/sbin/nginx');
  if(step===8)return i===0?contains(result,'Installed: '+old):i===1?pdfOK(result)&&s.packages.nginx===old:i===2?result.code===0&&s.packageIndex:i===3?contains(result,'Inst nginx-common')&&contains(result,'Inst nginx ')&&s.packages.nginx===old:i===4?result.code===0&&s.packages.nginx===latest&&s.packages.curl===curlOld:i===5?result.code===0&&result.out===latest:i===6?result.code===0&&s.packages.nginx===latest:pdfOK(result);
  if(step===10)return i===0?result.code===0&&Boolean(s.packages.nginx):i===1?contains(result,'nginx: /usr/sbin/nginx'):i===2?contains(result,'Remv nginx')&&Boolean(s.packages.nginx):i===3?result.code===0&&!s.units['nginx.service']?.active&&!s.units['nginx.service']?.enabled:i===4?result.code===0&&!s.packages.nginx:i===5?result.code===1&&!s.packages.nginx:i===6?contains(result,'Installed: (none)'):result.code===0;
  return false;
 }
 function run(command){
  const cmd=command.trim().replace(/ +/g,' ');
  if(next===commands.length){
   if(plannedMutations.has(cmd))return {code:2,err:'Exercise complete. Reset before making further changes.',solved:false};
   if(history.has(cmd))return {...history.get(cmd),solved:!protectedDamage&&!scopeDamage,hint:'Exercise complete. Previously recorded evidence.'};
   return {code:2,err:'Exercise complete. Reset to start another transaction.',solved:false};
  }
  const expected=commands[next];
  if(plannedMutations.has(cmd)&&cmd!==expected)return {code:2,err:'Complete the preceding checks before this change.',solved:false,hint:expected?'Next: '+expected:'Reset before repeating a change.'};
  const packagesBefore=pkgSnapshot(), statusesBefore=stateSnapshot(),holdsBefore=holdSnapshot(), beforeConfig=config(),indexBefore=s.packageIndex;
  const result=shell.run(cmd);
  const allowed=cmd===expected?(mutationScopes[cmd]??[]):[];
  const changes=[...keysChanged(packagesBefore,s.packages),...keysChanged(statusesBefore,s.packageStatus),...keysChanged(holdsBefore,s.packageHolds)];
  if(changes.some(name=>!allowed.includes(name))||indexBefore!==s.packageIndex&&cmd!==update)scopeDamage=true;
  if(fingerprint(file)!==originalFile||fingerprint(backup)!==originalBackup||fingerprint('/etc/hostname')!==originalHost||fingerprint('/etc/apt/sources.list.d/ubuntu.sources')!==originalSources||JSON.stringify(otherUnits())!==JSON.stringify(initialUnits))protectedDamage=true;
  // Configuration may appear on a fresh, approved install, or disappear only during the approved purge.
  if(config()!==beforeConfig&&!(cmd===expected&&((!beforeConfig&&[install,rockyInstall].includes(cmd))||(cmd===purge&&step===6&&!config()))))protectedDamage=true;
  if(step===10&&config()!==initialConfig)protectedDamage=true;
  if(cmd===expected&&evidence(next,cmd,result)&&!scopeDamage&&!protectedDamage){history.set(cmd,result);next++;}
  const solved=next===commands.length&&!protectedDamage&&!scopeDamage;
  return {...result,solved,hint:protectedDamage?'A protected file, host setting or unrelated service changed. Reset and preserve it.':scopeDamage?'Package changes exceeded the approved transaction. Reset to try again.':solved?'':commands[next]?'Next: '+commands[next]:''};
 }
 return {goal,commands,run,packageRows:()=>['nginx',step===7?'nginx-filesystem':'nginx-common',...([3,8].includes(step)?['curl']:[])].map(name=>({
  name,state:s.packages[name]?'Installed':'Absent',detail:s.packageHolds[name]?'Held':s.packages[name]??'Not installed',command:step===7?'rpm -qi '+name:'apt-cache policy '+name,
 })),status:()=>[step===7?'Rocky · RPM':s.packageIndex?'Ubuntu · current index':'Ubuntu · stale index',s.units['nginx.service']?.active?'HTTP · available':'HTTP · offline',protectedDamage||scopeDamage?'Scope changed':'Bulletin preserved']};
}
