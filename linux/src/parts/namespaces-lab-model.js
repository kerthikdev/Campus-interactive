// Namespace resources are small lesson-scoped JS objects. No host namespace,
// process, mount, network or privileged operation is executed.
const ok=(out='')=>({code:0,out});
const fail=(err,code=1)=>({code,err});
const missMount=()=>({code:1,out:''});
const unknown=()=>fail('Unsupported command in this virtual namespace exercise.',127);
const nsHeader='NS         TYPE NPROCS PID COMMAND';
const hostMnt=4026531841, labMnt=4026532400, labUts=4026532411;
const mountHeader='TARGET      SOURCE FSTYPE OPTIONS';
const ipcHeader='------ Message Queues --------\nkey        msqid      owner      perms      used-bytes   messages';

function makeModel(stepNo){
  // Shared known fixture handles across inventory, target-entry and recap.
  const host={pid:1,comm:'systemd',mnt:hostMnt,uts:4026531838,hostname:'host-demo'};
  const target={pid:420,comm:'bash',mnt:labMnt,uts:labUts,hostname:'ns-lab',cgroup:'/lab/lesson'};
  const caller={pid:2817,uid:1000,hostname:host.hostname,propagation:'shared',mounts:new Set(),queues:[{key:'0x00001234',id:3}],kind:'host'};
  let current=caller;
  const stacks=new Map(), links=new Map();
  const nsRows=(kind,pid)=>{
    const rows=[];
    if((!kind||kind==='mnt')&&(!pid||pid===1))rows.push(hostMnt+' mnt       3   1 systemd');
    if((!kind||kind==='mnt')&&(!pid||pid===420))rows.push(labMnt+' mnt       1 420 bash');
    if((!kind||kind==='uts')&&(!pid||pid===420))rows.push(labUts+' uts       1 420 bash');
    return rows;
  };
  const localLink=(ns,dev)=>links.get(dev)?.ns===ns?links.get(dev):null;
  const enter=(kind,overrides={})=>{
    if(current!==caller)return fail('Already inside a private virtual shell.');
    current={...caller,mounts:new Set(caller.mounts),queues:caller.queues.slice(),kind,...overrides};
    return ok();
  };
  function run(cmd,mutation){
    let m;
    if(cmd==='help')return ok('Inspect the guided handles and virtual resources.');
    if((m=/^lsns(?: -t (mnt|uts))?(?: -p (1|420))?$/.exec(cmd))){
      if(!m[1]&&!m[2])return unknown();
      if(![1,2,8,9].includes(stepNo))return unknown();
      const rows=nsRows(m[1],m[2]?Number(m[2]):null);
      return ok([nsHeader,...rows].join('\n'));
    }
    if((m=/^(readlink|ls -l) \/proc\/(1|420)\/ns\/(mnt|uts)$/.exec(cmd))){
      if(![1,2,8,9].includes(stepNo))return unknown();
      const object=m[2]==='1'?host:target;
      const link=m[3]+':['+object[m[3]]+']';
      return ok(m[1]==='readlink'?link:'lrwxrwxrwx 1 root root 0 Dec 25 12:00 '+m[3]+' -> '+link);
    }
    if(cmd==='ps -p 420 -o pid,comm')return current.kind==='pid'||stepNo===3?{code:1,out:'  PID COMMAND'}:ok('  PID COMMAND\n  '+target.pid+' '+target.comm);
    if(cmd==='cat /proc/420/cgroup')return [1,2,8,9].includes(stepNo)?ok('0::'+target.cgroup):fail('Virtual process not visible.');
    if(cmd==='ps -o pid,ppid,comm'){
      return current.kind==='pid'?ok('  PID  PPID COMMAND\n    1     0 bash\n    7     1 ps'):
        ok('  PID  PPID COMMAND\n 2817  2816 bash\n 2818  2817 ps');
    }
    if(cmd==='findmnt -no PROPAGATION /')return ok(current.propagation);
    if(cmd==='findmnt --mountpoint /mnt/ns-lab'){
      return current.mounts.has('/mnt/ns-lab')?ok(mountHeader+'\n/mnt/ns-lab tmpfs  tmpfs  rw,relatime'):fail('No matching mount in this view.');
    }
    if(cmd==='findmnt -no SOURCE /mnt/ns-lab')return current.mounts.has('/mnt/ns-lab')?ok('tmpfs'):missMount();
    if(cmd==='hostname')return ok(current.hostname);
    if(cmd==='ipcs -q')return ok([ipcHeader,...current.queues.map(q=>q.key+' '+String(q.id).padEnd(10)+' alex       600        0            0')].join('\n'));
    if(cmd==='id -u')return ok(String(current.uid));
    if(cmd==='cat /proc/self/uid_map')return ok(current.kind==='user'?'         0       1000          1':'         0          0 4294967295');
    if(cmd==='sudo nsenter --target 420 --uts hostname')return stepNo===8?ok(target.hostname):unknown();
    if(cmd==='sudo ip netns list'||cmd==='ip netns list')return ok([...stacks.keys()].join('\n'));
    if((m=/^(?:sudo )?ip -n (lab-[ab]) (?:addr|link) show dev (veth-[ab])$/.exec(cmd))){
      if(!stacks.has(m[1]))return fail('Virtual network namespace not found.');
      const link=localLink(m[1],m[2]);if(!link)return fail('Virtual device not found.');
      return ok(m[2]+': '+(link.up?'UP':'DOWN')+(link.address?'\n    inet '+link.address:''));
    }
    if((m=/^sudo ip netns exec (lab-[ab]) ping -c 1 (192\.0\.2\.[12])$/.exec(cmd))){
      if(!stacks.has(m[1]))return fail('Virtual network namespace not found.');
      const source=[...links.values()].find(e=>e.ns===m[1]);
      const peer=source&&links.get(source.peer);
      const reachable=source?.up&&peer?.up&&peer.ns!==source.ns&&
        source.address&&peer.address===m[2]+'/30'&&stacks.has(peer.ns);
      return reachable?ok('64 bytes from '+m[2]+': icmp_seq=1 ttl=64 time=0.2 ms\n1 packets transmitted, 1 received, 0% packet loss'):
        {code:1,out:'1 packets transmitted, 0 received, 100% packet loss'};
    }
    // Only the next authored operation may mutate the virtual state.
    if(!mutation)return unknown();
    switch(cmd){
      case 'sudo unshare --pid --fork --mount-proc bash':return enter('pid',{pid:1,uid:0,propagation:'private'});
      case 'sudo unshare --mount --propagation private bash':return enter('mount',{uid:0,propagation:'private'});
      case 'sudo unshare --uts --ipc bash':return enter('uts-ipc',{uid:0,queues:[]});
      case 'unshare --user --map-root-user bash':return enter('user',{uid:0});
      case 'exit':
        if(current===caller)return fail('Not in a private shell.');
        current=caller;return ok();
      case 'mount -t tmpfs tmpfs /mnt/ns-lab':
        if(current.kind!=='mount'||current.propagation!=='private')return fail('A private mount tree is required.');
        if(current.mounts.has('/mnt/ns-lab'))return fail('Mount already exists.');
        current.mounts.add('/mnt/ns-lab');return ok();
      case 'hostname ns-lab':
        if(current.kind!=='uts-ipc')return fail('A private UTS namespace is required.');
        current.hostname='ns-lab';return ok();
      case 'sudo ip link add veth-a type veth peer name veth-b':
        if(stacks.size!==2||links.size)return fail('Create the two stacks before the link pair.');
        links.set('veth-a',{ns:'host',peer:'veth-b',up:false,address:null});
        links.set('veth-b',{ns:'host',peer:'veth-a',up:false,address:null});return ok();
      default:break;
    }
    if((m=/^sudo ip netns add (lab-[ab])$/.exec(cmd))){
      if(stacks.has(m[1]))return fail('Virtual namespace already exists.');
      stacks.set(m[1],{});return ok();
    }
    if((m=/^sudo ip link set (veth-[ab]) netns (lab-[ab])$/.exec(cmd))){
      const e=links.get(m[1]);
      if(!e||e.ns!=='host'||!stacks.has(m[2]))return fail('Virtual endpoint or target missing.');
      e.ns=m[2];return ok();
    }
    if((m=/^sudo ip -n (lab-[ab]) addr add (192\.0\.2\.[12]\/30) dev (veth-[ab])$/.exec(cmd))){
      const e=localLink(m[1],m[3]);if(!e||e.address)return fail('Virtual endpoint absent or already addressed.');
      e.address=m[2];return ok();
    }
    if((m=/^sudo ip -n (lab-[ab]) link set (veth-[ab]) up$/.exec(cmd))){
      const e=localLink(m[1],m[2]);
      if(!e||!e.address||e.up)return fail('Virtual endpoint missing, unaddressed or already up.');
      e.up=true;return ok();
    }
    return unknown();
  }
  function status(){
    if(stepNo===5)return [stacks.size+' virtual stacks',links.size+' endpoints • '+[...links.values()].filter(e=>e.up).length+' up'];
    if(stepNo===4)return [current.kind==='mount'?'Private mount view':'Host mount view',current.mounts.has('/mnt/ns-lab')?'tmpfs mounted':'No lab mount'];
    if(stepNo===3)return [current.kind==='pid'?'Inner PID 1':'Host PID view'];
    if(stepNo===6)return ['Hostname '+current.hostname,current.queues.length+' IPC queue(s)'];
    if(stepNo===7)return ['UID '+current.uid,current.kind==='user'?'0 maps to 1000':'Host user view'];
    return ['Target PID '+target.pid,'Mount '+target.mnt+' • UTS '+target.uts];
  }
  return {run,status};
}
export function namespaceLab(number,section){
  const checks=section.cards.flatMap(c=>c.commands);
  const commands=checks.map(c=>c.command);
  const model=makeModel(number);
  let next=0;
  const done=()=>next===checks.length;
  return {
    goal:'Virtual simulation: '+section.goal+' Use the guided commands in order. No host changes.',
    commands,
    status:()=>['Virtual · namespaces',next?checks[next-1].badge:'Ready',next+'/'+checks.length+' checks',...model.status()],
    run(input){
      const cmd=typeof input==='string'?input.trim():'';
      if(cmd.length>180||/[\r\n]/.test(cmd))return {...unknown(),solved:false};
      const planned=!done()&&cmd===commands[next];
      if(!planned&&!done()&&commands.slice(next+1).includes(cmd))return {code:2,err:'Run the preceding guided check first; no state changed.',solved:false,hint:'Next: '+commands[next]};
      const result=model.run(cmd,planned);
      if(!planned)return {...result,solved:false,hint:result.code===127?'Use the guided command or inspect supported virtual resources.':'Exploratory inspection; no guided progress awarded.'};
      const check=checks[next];
      if(result.code!==check.code||(result.out??'').trim()!==check.out.trim())return {...result,solved:false,hint:'The virtual check did not reach its expected state. Reset to retry.'};
      next++;
      return {...result,solved:done(),hint:done()?'All virtual checks complete.':'Evidence recorded. Continue with the next guided command.'};
    }
  };
}
