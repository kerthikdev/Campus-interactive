// Bounded local browser-only models for Kernel, Swap and Backup lessons.
// Each lab owns a fresh virtual snapshot. Read-only exploration never advances
// checkpoints; a mutation must be the exact planned action and pass state checks.
import { createShell } from '../shell/engine.js';

const release='6.8.0-45-generic';
const newer='6.8.0-50-generic';
const output=out=>({code:0,out});
const error=(code,err)=>({code,err,out:''});
const denied=()=>error(2,'That virtual change is not authorized at this checkpoint.');
const noop=()=>output('');
const listed=(names)=>names.map(name=>'/boot/vmlinuz-'+name).join('\n');

function kernelModel(number) {
  const installed = number===2 ? [release,newer] : [release];
  const metadata={
    ext4:{size:1024000,used:1,description:'Fourth Extended Filesystem',file:'fs/ext4/ext4.ko'},
    overlay:{size:204800,used:0,description:'Overlay filesystem',file:'fs/overlayfs/overlay.ko'},
  };
  const loaded=new Set(['ext4','overlay']);
  let runtime=60;
  const persistent=60;
  const filename=name=>'/lib/modules/'+release+'/kernel/'+metadata[name].file;
  return {
    label:'Virtual kernel',
    status:()=>number===2?'Running '+release.replace('-generic','')+' | '+installed.length+' installed':
      number===4?'overlay '+(loaded.has('overlay')?'loaded':'unloaded')+' | ext4 busy':
      number===5?'swappiness '+runtime+' | saved '+persistent:
      'Modules '+loaded.size+' | swappiness '+runtime,
    commands(cmd,allow) {
      switch(cmd) {
        case 'uname -r': return output(release);
        case 'uname -m': return output('x86_64');
        case 'uname -rm': case 'uname -mr': return output(release+' x86_64');
        case 'uname -s': return output('Linux');
        case 'ls /boot/vmlinuz*': return output(listed(installed));
        case 'lsmod':
          return output('Module                  Size  Used by\n'+[...loaded].map(name=>
            name.padEnd(20)+' '+metadata[name].size+'  '+metadata[name].used).join('\n'));
        case 'cat /proc/modules':
          return output([...loaded].map(name=>name+' '+metadata[name].size+' '+metadata[name].used+' - Live 0x00000000').join('\n'));
        case 'sysctl vm.swappiness': return output('vm.swappiness = '+runtime);
        case 'cat /proc/sys/vm/swappiness': return output(String(runtime));
        case 'cat /etc/sysctl.d/99-lab.conf':
        case 'grep vm.swappiness /etc/sysctl.d/99-lab.conf':
          return output('vm.swappiness = '+persistent);
      }
      const moduleInfo=/^modinfo( -F filename)? (overlay|ext4)$/.exec(cmd);
      if(moduleInfo) {
        const name=moduleInfo[2];
        if(moduleInfo[1]) return output(filename(name));
        return output('license:        GPL\ndescription:    '+metadata[name].description);
      }
      const plan=/^modprobe --show-depends (overlay)$/.exec(cmd);
      if(plan)return output('insmod '+filename(plan[1]));
      const change=/^(sudo )?modprobe (-r )?(overlay|ext4)$/.exec(cmd);
      if(change) {
        if(!change[1])return error(1,'modprobe: Operation not permitted');
        const name=change[3],remove=Boolean(change[2]);
        if(remove&&metadata[name].used!==0)return error(1,'modprobe: FATAL: Module '+name+' is in use.');
        if(!allow||number!==4||name!=='overlay')return denied();
        if(remove&&!loaded.has(name))return error(1,'modprobe: module '+name+' not loaded');
        if(remove)loaded.delete(name);else loaded.add(name);
        return noop();
      }
      const sysctl=/^(sudo )?sysctl -w vm.swappiness=(-?\d+)$/.exec(cmd);
      if(sysctl) {
        if(!sysctl[1])return error(1,'sysctl: permission denied on key');
        const value=Number(sysctl[2]);
        if(!Number.isInteger(value)||value<0||value>200)return error(1,'sysctl: setting key "vm.swappiness": Invalid argument');
        if(!allow||number!==5)return denied();
        runtime=value;
        return output('vm.swappiness = '+runtime);
      }
      return null;
    },
    verify:()=>loaded.has('overlay')&&loaded.has('ext4')&&runtime===persistent&&installed.includes(release),
  };
}

const ROOT='/home/alex/';
const memoryHeader='       total   used   free  shared  buff/cache  available';
function swapModel(number) {
  // Step 5 is a separate monitoring snapshot with previously allocated pages;
  // other scenarios begin with an unused machine or a blank disposable device.
  const pressure=number===5;
  const memory=pressure? {total:'7.7Gi',used:'7.2Gi',free:'120Mi',shared:'52Mi',cache:'392Mi',available:'128Mi',availableMi:128,freeKiB:122880} :
    {total:'7.7Gi',used:'2.1Gi',free:'3.0Gi',shared:'52Mi',cache:'2.6Gi',available:'5.3Gi',availableMi:5427,freeKiB:3145728};
  const devices={
    [pressure?'/dev/sda1':'/dev/vda2']:{label:'root',type:'ext4',protected:true},
    '/dev/vdb1':{label:'data',type:'ext4',protected:true},
    '/dev/vdb2':{label:'lab-swap',type:pressure?'swap':'',capacityMi:1024,signature:pressure},
  };
  const files=new Map();
  const active=new Map();
  let runtime=60;
  if(pressure)active.set('/dev/vdb2',{kind:'partition',sizeMi:1024,usedMi:256});
  const path=name=>name.startsWith('/')?name:ROOT+name;
  const format=(m,unit='Mi')=>m===0?'0B':m>=1024&&m%1024===0?String(m/1024)+(unit==='Mi'?'Gi':'G'):m+unit;
  const total=()=>[...active.values()].reduce((n,a)=>n+a.sizeMi,0);
  const used=()=>[...active.values()].reduce((n,a)=>n+a.usedMi,0);
  const areaRows=()=>active.size? ['NAME      TYPE SIZE USED PRIO',...[...active].map(([name,a])=>
    [name,a.kind,format(a.sizeMi,'M'),format(a.usedMi,'M'),'-2'].join(' '))
    ].join('\n'):'';
  const free=()=>[memoryHeader,
    'Mem: '+memory.total.padStart(7)+' '+memory.used.padStart(6)+' '+memory.free.padStart(6)+' '+memory.shared.padStart(6)+' '+memory.cache.padStart(9)+' '+memory.available.padStart(10),
    'Swap: '+format(total()).padStart(6)+' '+format(used()).padStart(6)+' '+format(total()-used()).padStart(6)].join('\n');
  const vmstat=()=>[' r b swpd    free si so us sy id wa',
    ...[0,1,2].map((i)=>{
      const si=pressure&&i===1?16:0,so=pressure&&i===1?32:0;
      return ' 1 0 '+String(used()*1024+(pressure&&i>0?16:0)).padStart(6)+' '+String(memory.freeKiB-(i===1?128:0)).padStart(7)+' '+String(si).padStart(2)+' '+String(so).padStart(2)+'  '+(pressure?'8  3 89':'2  1 97')+'  0';
    })].join('\n');
  const fileAllowed=name=>number===3&&name===ROOT+'swapfile'||number===6&&name===ROOT+'finalswap';
  return {
    label:'Virtual swap',
    status:()=>{
      if(number===4)return 'swappiness '+runtime+' | saved 60';
      if(number===2)return 'Areas '+active.size+' | /dev/vdb2 '+(active.has('/dev/vdb2')?'active':devices['/dev/vdb2'].signature?'signed':'blank');
      const allowed=number===3?ROOT+'swapfile':ROOT+'finalswap';
      const f=files.get(allowed);
      return 'Areas '+active.size+' | '+format(used())+' used'+
        (f?' | '+f.mode+(f.signature?' signed':' allocated'):'');
    },
    commands(cmd,allow) {
      switch(cmd){
        case 'swapon --show': return output(areaRows());
        case 'cat /proc/swaps': return output('Filename Type Size Used Priority'+
          ([...active].map(([name,a])=>'\n'+name+' '+a.kind+' '+a.sizeMi*1024+' '+a.usedMi*1024+' -2').join('')));
        case 'free -h': return output(free());
        case 'lsblk -f':
          return output('NAME FSTYPE LABEL\n'+Object.entries(devices).map(([name,d])=>name.replace('/dev/','').padEnd(5)+' '+d.type.padEnd(6)+' '+d.label).join('\n'));
        case 'df -h /':return output('Filesystem Size Used Avail Use% Mounted on\n'+(pressure?'/dev/sda1':'/dev/vda2')+'   40G  18G   20G  48% /');
        case 'df -i /':return output('Filesystem Inodes IUsed IFree IUse% Mounted on\n'+(pressure?'/dev/sda1':'/dev/vda2')+'  1048576 94208 954368 9% /');
        case 'vmstat 1 3': return output(vmstat());
        case 'sysctl vm.swappiness':return output('vm.swappiness = '+runtime);
        case 'cat /proc/sys/vm/swappiness':return output(String(runtime));
        case 'cat /etc/sysctl.d/99-lab.conf':return output('vm.swappiness = 60');
      }
      const info=/^blkid (\/dev\/vdb2|\/dev\/vda2|\/dev\/vdb1)$/.exec(cmd);
      if(info){const d=devices[info[1]];return d?.type?output(info[1]+': LABEL="'+d.label+'" TYPE="'+d.type+'"'):error(2,'No filesystem signature found.');}
      const stat=/^(?:stat -c '%a %s %n'|ls -l) (swapfile|finalswap)$/.exec(cmd);
      if(stat){
        const f=files.get(path(stat[1]));
        return f?output(cmd.startsWith('stat')?f.mode+' '+f.sizeMi*1048576+' '+stat[1]:
          (f.mode==='600'?'-rw-------':'-rw-r--r--')+' 1 alex alex '+f.sizeMi*1048576+' '+stat[1]):
          error(2,'No such virtual file: '+stat[1]);
      }
      const allocate=/^fallocate -l (\d+)M (swapfile|finalswap)$/.exec(cmd);
      if(allocate){const name=path(allocate[2]),size=Number(allocate[1]);
        if(!allow||!fileAllowed(name)||size!==(number===3?128:64)||files.has(name))return denied();
        files.set(name,{sizeMi:size,mode:'644',signature:false});return noop();
      }
      const chmod=/^chmod ([0-7]{3}) (swapfile|finalswap)$/.exec(cmd);
      if(chmod){const name=path(chmod[2]),f=files.get(name);
        if(!f)return error(1,'No such virtual file: '+chmod[2]);
        if(!allow||!fileAllowed(name)||chmod[1]!=='600'||active.has(name))return denied();
        f.mode='600';return noop();
      }
      const area=/^(sudo )?(mkswap|swapon|swapoff) (\/dev\/vdb2|\/dev\/vda2|\/dev\/vdb1|swapfile|finalswap)$/.exec(cmd);
      if(area){
        if(!area[1])return error(1,area[2]+': Operation not permitted');
        const name=path(area[3]),device=devices[name],f=files.get(name),a=active.get(name);
        if(device?.protected)return error(1,'Protected mounted data filesystem; this disposable lab may not modify '+name);
        if(area[2]==='mkswap'){
          if(a)return error(1,'Swap area is active; refuse to overwrite its signature.');
          if(!device&&!f)return error(1,'No allocated backing file.');
          if(f&&f.mode!=='600')return error(1,'Require mode 0600 on a practice swap file before initialization.');
          if(!allow||!(number===2&&name==='/dev/vdb2')&&!fileAllowed(name))return denied();
          if(device){device.signature=true;device.type='swap';return output('Setting up swapspace version 1, size = 1 GiB');}
          f.signature=true;return output('Setting up swapspace version 1, size = '+f.sizeMi+'M');
        }
        if(area[2]==='swapon'){
          if(a)return error(1,'Swap area already active.');
          if(!(device?.signature||f?.signature))return error(1,'No valid swap signature.');
          if(f&&f.mode!=='600')return error(1,'Require private permissions before activation.');
          if(!allow||!(number===2&&name==='/dev/vdb2')&&!fileAllowed(name))return denied();
          active.set(name,{kind:device?'partition':'file',sizeMi:device?device.capacityMi:f.sizeMi,usedMi:0});
          return noop();
        }
        if(!a)return error(1,'swapoff: area is not active');
        const otherHeadroom=total()-a.sizeMi-(used()-a.usedMi);
        if(a.usedMi>memory.availableMi+otherHeadroom)return error(1,'Insufficient memory or other swap headroom to move the resident pages safely.');
        if(!allow||number!==6||!fileAllowed(name))return denied();
        active.delete(name);return noop();
      }
      const tune=/^(sudo )?sysctl -w vm.swappiness=(-?\d+)$/.exec(cmd);
      if(tune){
        if(!tune[1])return error(1,'sysctl: Permission denied');
        const value=Number(tune[2]);
        if(value<0||value>200)return error(1,'sysctl: Invalid argument');
        if(!allow||number!==4)return denied();runtime=value;
        return output('vm.swappiness = '+runtime);
      }
      return null;
    },
    verify:()=>number===2?active.has('/dev/vdb2')&&devices['/dev/vdb2'].signature:
      number===3?active.has(ROOT+'swapfile')&&files.get(ROOT+'swapfile')?.mode==='600':
      number===6?!active.size&&files.get(ROOT+'finalswap')?.signature&&files.get(ROOT+'finalswap')?.mode==='600':
      runtime===60,
  };
}

const archiveNames=['project.tar','project.tar.gz','restore.tar','final.tar.gz','backups/full-001.tar','backups/increment-002.tar','backups/increment-003.tar'];
const sourceFiles=['report.txt','settings.ini'];
function backupModel(number) {
  const shell=createShell({fixtures:{files:{
    '/home/alex/project/report.txt':[number===1?'Campus bulletin draft\n':'Campus bulletin verified\n'],
    '/home/alex/project/settings.ini':[number===1?'mode=draft\n':'mode=practice\n'],
    '/home/alex/mirror':[null,'alex','rwxr-xr-x'],
    '/home/alex/mirror/keep.txt':['Unrelated destination file\n'],
    '/home/alex/app.log':['2026-12-27 INFO ready\n'],
    '/home/alex/backups':[null,'alex','rwxr-xr-x'],
    '/home/alex/backup-plan.txt':['copies: original, local disk, off-site vault\nmedia: primary disk, independent backup storage\n'],
    '/home/alex/restore-manifest.txt':['full-001.tar\nincrement-002.tar\nincrement-003.tar\n'],
  }}});
  if(number===1){
    // The fixture uses simple tar snapshots of the base and changed file
    // sets, not GNU tar's listed-incremental format. No network or off-site I/O.
    for(const command of ['tar -cf backups/full-001.tar project/',
      'echo Campus bulletin verified > project/report.txt',
      'tar -cf backups/increment-002.tar project/report.txt',
      'echo mode=practice > project/settings.ini',
      'tar -cf backups/increment-003.tar project/settings.ini']) {
      if(shell.run(command).code!==0)throw new Error('Invalid virtual backup fixture');
    }
  }
  const original=Object.fromEntries(sourceFiles.map(f=>{
    const node=shell.inspect('project/'+f);
    return [f,{content:node.content,mode:node.mode,owner:node.owner,group:node.group}];
  }));
  const logOriginal=shell.inspect('app.log').content;
  let preview=null,applied=false;
  const archiveExists=name=>Object.hasOwn(shell.state.archives,ROOT+name)&&Boolean(shell.inspect(name));
  const sameTree=prefix=>sourceFiles.every(f=>{
    const node=shell.inspect(prefix+'/'+f);
    return node&&Object.entries(original[f]).every(([key,value])=>node[key]===value);
  });
  const exactRead=cmd=>{
    if(['cat backup-plan.txt','cat restore-manifest.txt','cat project/report.txt','cat project/settings.ini','cat app.log',
      'ls project','ls mirror','ls backups','ls app.log app.log.gz','gzip -dc app.log.gz'].includes(cmd))return true;
    if(archiveNames.some(name=>cmd==='tar -tf '+name||cmd==='tar -tzf '+name))return true;
    if(['mirror','restore-test/project','final-test/project'].some(dir=>
      sourceFiles.some(f=>cmd==='diff project/'+f+' '+dir+'/'+f)))return true;
    return false;
  };
  const writes=new Set(['tar -cf project.tar project/','tar -czf project.tar.gz project/',
    'gzip -k app.log','rsync -ai project/ mirror/','tar -cf restore.tar project/',
    'mkdir restore-test','tar -xf restore.tar -C restore-test','tar -czf final.tar.gz project/',
    'mkdir final-test','tar -xzf final.tar.gz -C final-test']);
  return {
    label:'Virtual backup',
    status:()=>{
      const count=Object.keys(shell.state.archives).length;
      const detail=number===4?(applied?'Mirror verified':preview!==null?'Preview recorded':'Preview not yet recorded'):
        number===3?(shell.inspect('app.log.gz')?'Source + gzip':'Source only'):
        number===5?(sameTree('restore-test/project')?'Restore matches':'Restore not verified'):
        number===6?(sameTree('final-test/project')?'Restore matches':'Restore not verified'):'Original preserved';
      return 'Archives '+count+' | '+detail;
    },
    commands(cmd,allow) {
      // A bounded tar -xO view reads a regular member from the saved virtual
      // archive snapshot. It neither creates files nor touches the working tree.
      const memberQuery=/^tar -xOf (backups\/(?:full-001|increment-002|increment-003)\.tar) (project\/(?:report\.txt|settings\.ini))$/.exec(cmd);
      if(memberQuery){
        const [archive,member]=memberQuery.slice(1);
        const snapshot=shell.state.archives[ROOT+archive];
        if(!snapshot)return error(2,'No such virtual archive: '+archive);
        for(const [root,node] of Object.entries(snapshot)){
          const normalized=root.replace(/\/$/,'');
          if(member===normalized&&node.type==='file')return output(node.content.trimEnd());
          if(!member.startsWith(normalized+'/')||node.type!=='dir')continue;
          let entry=node;
          for(const component of member.slice(normalized.length+1).split('/'))entry=entry?.children?.[component];
          if(entry?.type==='file')return output(entry.content.trimEnd());
        }
        return error(2,'Archive does not contain member '+member);
      }
      if(cmd==='rsync -ani project/ mirror/'){
        const result=shell.run(cmd);
        if(allow&&number===4&&result.code===0)preview=result.out;
        return result;
      }
      if(exactRead(cmd))return shell.run(cmd);
      if(!writes.has(cmd))return null;
      if(!allow)return denied();
      if(cmd==='rsync -ai project/ mirror/'&&(preview===null||number!==4))return error(2,'Preview the planned synchronization before applying it.');
      const targetArchive=archiveNames.find(name=>cmd.includes(' '+name+' '));
      if(cmd.startsWith('tar -c')&&targetArchive&&archiveExists(targetArchive))return error(1,'Existing archive would be overwritten; reset this virtual exercise.');
      const result=shell.run(cmd);
      if(result.code===0&&cmd==='rsync -ai project/ mirror/'){
        if(result.out!==preview||!sameTree('mirror')||shell.inspect('mirror/keep.txt')?.content!=='Unrelated destination file\n'){
          return error(1,'Mirror contents or itemized changes differ from the reviewed plan.');
        }
        applied=true;
      }
      return result;
    },
    verify:()=>{
      if(!sameTree('project')||shell.inspect('app.log')?.content!==logOriginal)return false;
      switch(number){
        case 1:return archiveNames.slice(-3).every(archiveExists);
        case 2:return archiveExists('project.tar')&&archiveExists('project.tar.gz')&&Boolean(shell.inspect('project.tar.gz')?.compressed);
        case 3:return Boolean(shell.inspect('app.log.gz')?.compressed)&&shell.inspect('app.log.gz')?.content===logOriginal;
        case 4:return applied&&sameTree('mirror')&&shell.inspect('mirror/keep.txt')?.content==='Unrelated destination file\n';
        case 5:return archiveExists('restore.tar')&&sameTree('restore-test/project');
        case 6:return archiveExists('final.tar.gz')&&sameTree('final-test/project');
        default:return false;
      }
    },
  };
}

export function systemLab(id,number,lesson){
  if(!Number.isInteger(number)||number<1||number>6||!lesson)throw new RangeError('Unknown system lab');
  const factories={kernel:kernelModel,swap:swapModel,backup:backupModel};
  if(!Object.hasOwn(factories,id))throw new RangeError('Unknown system model');
  const model=factories[id](number);
  const commands=lesson.parts.flatMap(part=>part.actions.map(action=>action.command));
  let next=0;
  return {
    goal:'Virtual '+id+' snapshot · '+lesson.goal+' No host changes.',
    commands,
    status:()=>[model.label,next+'/'+commands.length+' checks',model.status()],
    run(input){
      const cmd=typeof input==='string'?input.trim():'';
      const planned=next<commands.length&&cmd===commands[next];
      const result=model.commands(cmd,planned);
      if(!result)return {code:127,err:'Unsupported command in this virtual '+id+' scenario.',solved:false,
        hint:'Use the listed actions or supported read-only evidence commands.'};
      if(!planned)return {...result,solved:false,hint:result.code?'No checkpoint advanced. No state changed.':'Exploratory read only. No checkpoint advanced.'};
      if(result.code!==0)return {...result,solved:false,hint:'Check the virtual state and reset if needed.'};
      if(next===commands.length-1&&!model.verify())return {...error(1,'The required final state was not verified.'),solved:false};
      next++;
      return {...result,solved:next===commands.length,hint:next===commands.length?'Virtual state verified.':'Checkpoint saved. Continue to the next action.'};
    },
  };
}
