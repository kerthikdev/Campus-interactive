import { createShell } from '../shell/engine.js';

const lookup = 'pgrep -u ava -a -x python3';
const details = pid => 'ps -p '+pid+' -o user,pid,ppid,state,ni,args';
const checkTest = 'ps -p 3190 -o user,pid,ppid,lstart,args';
const priorities = 'ps -o pid,ni,args -p 3120,3190';
const exercises = [
  ['List Ava’s Python jobs. Select the row for the test export to inspect its arguments.', [lookup,details(3190)]],
  ['Compare the parent and state of both workers. Inspect Bash to verify the shared parent.', ['ps -o pid,ppid,state,args -p 3120,3190',details(2817)]],
  ['Sort the workers by CPU usage. Inspect the arguments of the busiest worker.', ['ps -p 3120,3190 -o pid,etime,pcpu,args --sort=-pcpu',details(3190)]],
  ['Take one top sample and compare both logs. Which job keeps retrying the same page?', ['top -b -n 1 -p 3120,3190','tail -n 3 test.log','tail -n 2 monday.log']],
  ['Inspect the test worker’s status and confirm its full command in the process table.', ['cat /proc/3190/status',checkTest]],
  ['A practice timer is running. Pause it, resume it and request a normal exit. Leave both exports alone.', []],
  ['Preview an exact match for the test export. Stop that match only, then list the remaining Python jobs.', ["pgrep -u ava -af -x 'python3 export[.]py test'", "pkill -TERM -u ava -f -x 'python3 export[.]py test'",lookup]],
  ['Make the test worker less competitive by setting nice to 10. Check that Monday stays at 0.', [priorities,'renice 10 -p 3190']],
  ['Bring the timer to the foreground. Suspend it with Ctrl+Z, resume in the background and check jobs.', ['fg %1','^Z','bg %1','jobs -l']],
  ['The timer started with nohup. Remove it from the job list, check jobs, then confirm the PID still exists.', []],
  ['Confirm the owner, start time and arguments of PID 3190. Request a graceful stop and verify the remaining export.', [checkTest,'kill -TERM 3190',lookup,'tail -n 1 test.log']],
  ['Verify a nonempty virtual PDF, its header and Monday’s completion log. Inspect the waiting uploader and its storage log.', ['test -s monday.pdf && echo nonempty','file monday.pdf','tail -n 1 monday.log','ps -p 5200 -o pid,ppid,state,pcpu,comm','tail -n 1 upload.log']],
];

const worker = (name,extra={}) => ({name,user:'ava',ppid:2817,tty:'pts/0',nice:0,...extra});
const states = {R:'Running',S:'Sleeping',T:'Stopped',D:'I/O wait'};

export function processLab(step) {
  const [goal,choices] = exercises[step-1];
  const processes = {
    1: {name:'systemd',user:'root',nice:0},
    2817: worker('bash',{ppid:1}),
    3120: worker('python3 export.py monday',{cpu:step===4?3:14.8,memory:1.5,rss:61440,vsz:245760,elapsed:'06:25',longStart:'Mon Jun 15 09:59:35 2026'}),
    3190: worker('python3 export.py test',{state:'R',cpu:step===4?96:87.2,memory:3,rss:122880,vsz:524288,elapsed:'04:10',nice:step===11?10:0,longStart:'Mon Jun 15 10:01:50 2026'}),
  };
  if (step===12) {
    delete processes[3120];
    delete processes[3190];
    processes[5200]=worker('uploader',{ppid:1,state:'D',cpu:0.1,tty:'?'});
  }
  const dir='/home/ava';
  const shell = createShell({fixtures:{
    user:'ava', accounts:{ava:{uid:1001,group:'ava',groups:[],home:dir,shell:'/bin/bash'}},
    processes,files:{
      [dir]:[null,'ava','rwxr-x---'],
      [dir+'/test.log']:['10:04 page 7 retry 1\n10:05 page 7 retry 2\n10:06 page 7 retry 3\n','ava'],
      [dir+'/monday.log']:[step===12?'10:11 page 8 saved\n10:12 monday.pdf written\n':'10:04 page 4 saved\n10:06 page 6 saved\n','ava'],
      [dir+'/upload.log']:['11:02 waiting for storage\n','ava'],
      ...(step===12?{[dir+'/monday.pdf']:['%PDF-1.7\n% Virtual training document\n','ava','rw-r-----']}:{}),
    },
  }});
  const s=shell.state;
  const commands=[...choices];
  if ([6,9,10].includes(step)) {
    shell.run(step===10?'nohup sleep 60 &':step===9?'sleep 180 &':'sleep 300 &');
  }
  const timer=s.lastBackgroundPid;
  if (step===6) commands.push(...['STOP','CONT','TERM'].map(sig=>'kill -'+sig+' '+timer));
  if (step===10) commands.push('disown %1','jobs -l',details(timer));
  const observed=new Set();
  let phase=0;
  let altered=false;
  const snapshot = pid => { const p=s.processes[pid]; return p && [p.name,p.user,p.ppid,p.nice,Boolean(p.stopped),p.state||'S']; };
  const initialMonday=snapshot(3120), initialTest=snapshot(3190), initialUploader=snapshot(5200);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const initialLogs=Object.fromEntries(['monday.log','test.log','upload.log'].map(name=>[name,shell.inspect(dir+'/'+name).content]));
  let expectedTestLog=initialLogs['test.log'];
  const initialPdf=shell.inspect(dir+'/monday.pdf')?.content;
  function rows() {
    return Object.entries(s.processes).filter(([pid])=>pid!=='1').map(([pid,p])=>({
      pid,name:p.name,nice:p.nice,command:details(pid),
      state:p.stopped?'Stopped':s.foreground===Number(pid)?'Foreground':states[p.state || 'S'],
    }));
  }
  function run(cmd) {
    const index=commands.indexOf(cmd);
    if (s.foreground && cmd!=='^Z') return {err:'The timer owns the terminal. Choose Ctrl+Z to suspend it.',solved:false};
    let result;
    if (step===12 && ['test -s monday.pdf','test -s monday.pdf && echo nonempty','file monday.pdf'].includes(cmd)) {
      // The tiny fixture represents a PDF header only; it is never parsed or opened as a document.
      const doc=shell.inspect(dir+'/monday.pdf');
      const hasContent=doc?.type==='file' && Boolean(doc.content);
      result=cmd==='file monday.pdf' ? {code:0,out:hasContent && doc.content.startsWith('%PDF-1.7')?'monday.pdf: PDF document, version 1.7 (virtual header)':'monday.pdf: missing or unexpected header'} : {code:hasContent?0:1,out:hasContent&&cmd.includes('echo')?'nonempty':''};
    } else result=shell.run(cmd);
    const table=s.processes;
    if (step!==12 && !same(snapshot(3120),initialMonday)) {
      altered=true;
      return {...result,solved:false,hint:'Monday’s export was changed. Reset and check the arguments first.'};
    }
    if ([1,2,3,4,5,6,9,10].includes(step) && !same(snapshot(3190),initialTest) || step===8 && (!table[3190] || table[3190].stopped) || step===12 && !same(snapshot(5200),initialUploader)) altered=true;
    if ([7,11].includes(step) && (phase<1 || index!==1 && phase<2) && !same(snapshot(3190),initialTest)) altered=true;
    if (step===11 && index===1 && phase===1 && result.code===0) {
      expectedTestLog=initialLogs['test.log']+'10:10 test cancelled, temporary files closed\n';
      shell.inspect(dir+'/test.log').content=expectedTestLog;
    }
    if (['monday.log','upload.log'].some(name=>shell.inspect(dir+'/'+name)?.content!==initialLogs[name]) || shell.inspect(dir+'/test.log')?.content!==expectedTestLog || step===12 && shell.inspect(dir+'/monday.pdf')?.content!==initialPdf) altered=true;
    if(altered) return {...result,solved:false,hint:'Protected process or evidence changed. Reset and preserve the original work.'};
    const success=result.code===0 || (cmd==='^Z' && result.code===148);
    if (!success) return {...result,solved:false};
    if (index>=0) observed.add(index);
    let solved=false;
    if ([6,7,9,10,11].includes(step)) {
      if (index===phase) phase++;

      if ((step===7 || step===11) && !table[3190] && phase<2) {
        return {...result,solved:false,hint:'The test job exited before the identity check. Reset and inspect it first.'};
      }
      solved=phase>=3 && (step===6 ? !table[timer] : step===9 ? phase===4 && table[timer] && !table[timer].stopped :
        step===10 ? table[timer] && !s.jobs.includes(timer) : step===11 ? phase===4 && !table[3190] && shell.inspect(dir+'/test.log').content.endsWith('temporary files closed\n') : !table[3190]);
    } else if (step===8) {
      solved=index===0 && table[3190]?.nice===10 && !table[3190].stopped;
    } else {
      solved=observed.size===commands.length;
    }
    const hint = cmd==='^Z' ? 'Suspended. Resume with bg %1.' :
      step===6 && !table[timer] && !solved ? 'Timer ended too early. Reset and try STOP, CONT, then TERM.' :
      step===9 && s.foreground ? 'The timer has the terminal. Choose Ctrl+Z to suspend it.' : '';
    return {...result,solved:Boolean(solved),hint};
  }
  return {goal,commands,rows,run,status:()=>['PID','Command','State','Nice']};
}
