import { createShell } from '../shell/engine.js';

const nginx = 'nginx.service';
const worker = 'bulletin.service';
const status = unit => 'systemctl status ' + unit;
const ctl = (action, unit=nginx) => 'sudo systemctl ' + action + ' ' + unit;
const active = unit => 'systemctl is-active ' + unit;
const enabled = unit => 'systemctl is-enabled ' + unit;
const journal = unit => 'journalctl -u ' + unit + ' -n 3 --no-pager';
const pid = 'systemctl show nginx -p MainPID';
const http = 'curl -I http://localhost/bulletin.pdf';
const loadState = 'systemctl show nginx -p LoadState -p ActiveState';
const previewBoot = enabled('preview.service');
const socket = "sudo ss -ltnp 'sport = :80'";
const ready = result => result.code===0 && /HTTP\/1\.1 200 OK/.test(result.out) && /Content-Type: application\/pdf/i.test(result.out);
const readyWorker = result => result.code===0 && /queue opened/.test(result.out) && /worker ready/.test(result.out);
const unitFile = '[Unit]\nDescription=Campus publishing worker\n[Service]\nType=simple\nUser=bulletin\nExecStart=/opt/campus/worker\n[Install]\nWantedBy=multi-user.target\n';
const validConfig = 'events {}\nhttp { server { listen 80; } }\n';
const override = '[Service]\nRestart=on-failure\nRestartSec=5s\n';

const exercises = [
  ['Confirm who serves the bulletin: inspect nginx and verify the reader’s URL.', [status(nginx),pid,loadState,http]],
  ['Record status, stop nginx for maintenance, confirm the reader outage and unchanged boot policy, then recover.', [status(nginx),ctl('stop'),http,enabled(nginx),ctl('start')]],
  ['Find stopped services in the full list, inspect unit files and verify the default boot target.', ['systemctl list-units --all --type=service','systemctl list-unit-files',active(nginx),'systemctl get-default','systemctl list-dependencies multi-user.target --plain']],
  ['Start nginx. Record its PID, validate syntax, reload and compare the PID. Restart and confirm it changes.', [ctl('start'),pid,'sudo nginx -t',ctl('reload'),ctl('restart'),http]],
  ['Disable nginx at boot without stopping it. Check both switches, then restore the original boot policy.', [ctl('disable'),active(nginx),enabled(nginx),ctl('enable')]],
  ['Find the failed configuration in the journal, test the broken syntax, copy the approved repair, validate again and recover HTTP.', [journal(nginx),'sudo nginx -t','sudo cp nginx.fixed /etc/nginx/nginx.conf',ctl('start'),http]],
  ['Read the draft unit, copy it into the local systemd directory, verify it, reload systemd, then start the worker and read its log.', ['cat bulletin.service','sudo cp bulletin.service /etc/systemd/system/bulletin.service','sudo systemd-analyze verify /etc/systemd/system/bulletin.service','sudo systemctl daemon-reload',ctl('start',worker),active(worker),journal(worker)]],
  ['Review the candidate restart settings and the recorded failure/retry evidence. Inspect the current worker.', ['grep Restart candidate.service',journal(worker),status(worker)]],
  ['Inspect dependency settings and the recorded queue startup timeline. Check whether the queue and worker are running.', ['systemctl show bulletin -p Wants','cat candidate.service','journalctl -u queue -u bulletin -n 3 --no-pager',active('queue.service'),active(worker)]],
  ['Review the base definition, install the prepared local drop-in, reload definitions, inspect the applied policy and restart the worker.', ['systemctl cat bulletin','sudo mkdir -p /etc/systemd/system/bulletin.service.d','sudo cp override.conf /etc/systemd/system/bulletin.service.d/override.conf','sudo systemctl daemon-reload','systemctl show bulletin -p Restart -p RestartUSec',ctl('restart',worker),active(worker),journal(worker)]],
  ['Read the failed-start journal, stop only the approved preview service holding port 80, validate syntax, restore nginx and verify boot and HTTP.', [journal(nginx),socket,ctl('stop','preview.service'),previewBoot,'sudo nginx -t',ctl('start'),enabled(nginx),http]],
];

export function serviceLab(step) {
  const [goal, commands] = exercises[step-1];
  const files = {
    '/etc/nginx/nginx.conf':[step===6?validConfig.replace('listen 80','listenx 80'):validConfig,'root'],
    '/home/alex/nginx.fixed':[validConfig,'alex'],
    '/home/alex/bulletin.service':[unitFile,'alex'],
    '/home/alex/candidate.service':[step===9?'[Unit]\nWants=metrics.service\nRequires=queue.service\nAfter=queue.service\n':unitFile+'\n'+override,'alex'],
    '/home/alex/override.conf':[override,'alex'],
    '/opt/campus/worker':['#!/bin/bash\nexec sleep infinity\n','root','rwxr-xr-x'],
  };
  const installedUnit=step===9?unitFile.replace('[Service]','Wants=metrics.service\n[Service]'):unitFile;
  if ([8,9,10,11].includes(step)) files['/etc/systemd/system/bulletin.service']=[installedUnit,'root'];
  const fixtures = {
    files,
    groups:{bulletin:1400},accounts:{bulletin:{uid:1400,group:'bulletin',groups:[],home:'/opt/campus',shell:'/usr/sbin/nologin'}},
    systemd:{checkNginxConfig:true,targets:['multi-user.target'],readyLogs:{[worker]:['queue opened','worker ready']},...(step===11?{portHolder:'preview'}:{})},
    services:{
      [nginx]:{active:![3,4,6,11].includes(step),enabled:true},
      ...(step===11?{'preview.service':{active:true,enabled:false}}:{}),
      ...([8,9,10,11].includes(step)?{[worker]:{active:true,enabled:false,...(step===8?{nRestarts:1}:{})}}:{}),
      ...(step===9?{'queue.service':{active:true,enabled:false}}:{}),
    },
    endpoints:{localhost:{address:'127.0.0.1',unit:nginx,paths:{'/bulletin.pdf':{body:'Campus bulletin',contentType:'application/pdf'}}}},
    processes:{1:{name:'systemd',user:'root'}},
  };
  const events = step===8 ? [[worker,'Main process exited, status=1/FAILURE'],[worker,'Scheduled restart job after 5s'],[worker,'Replacement worker ready']] :
    step===9 ? [['queue.service','Process started'],[worker,'Connection refused while queue was initializing'],['queue.service','Queue ready']] : [];
  fixtures.systemd.entries=events.map(([unit,message],i)=>({unit,message,time:'2026-11-25T09:10:0'+(step===8?[0,5,5][i]:[0,1,3][i])+'Z'}));
  const shell=createShell({fixtures});
  const s=shell.state;
  if ([8,9,10,11].includes(step)) shell.run('sudo systemctl daemon-reload');
  if ([6,11].includes(step)) shell.run(ctl('start'));
  const observed=new Set();
  const running=unit=>Boolean(s.units[unit]?.active);
  let previousPID, reloadedPID, finalPID, failedSyntax=false, repairedSyntax=false, outage=false, disabled=false, bootChecked=false;
  let baseInspected=false, copied=false, verified=false, registered=false, policy=false, restarted=false;
  const mutable=step===11?[nginx,'preview.service']:[7,10].includes(step)?[worker]:[nginx];
  const protectedUnits=Object.keys(s.units).filter(name=>!mutable.includes(name));
  const protectedState=protectedUnits.map(name=>[name,Boolean(s.units[name].active),Boolean(s.units[name].enabled)]);
  let unexpectedChange=false, invalidOrder=false, validatedConfig, failureRead=false, previewInspected=false, previewDisabled=false;
  const configContent=()=>shell.inspect('/etc/nginx/nginx.conf')?.content;
  const baseContent=()=>shell.inspect('/etc/systemd/system/bulletin.service')?.content;
  const overrideContent=()=>shell.inspect('/etc/systemd/system/bulletin.service.d/override.conf')?.content;
  function run(command) {
    const cmd=command.trim().replace(/ +/g,' ');
    const result=step===11 && cmd===socket ? {code:0,out:'State  Recv-Q Send-Q Local Address:Port Peer Address:Port\n'+(running('preview.service')?'LISTEN 0 128 0.0.0.0:80 0.0.0.0:* users:(("preview",pid=2300,fd=3))':running(nginx)?'LISTEN 0 128 0.0.0.0:80 0.0.0.0:* users:(("nginx",fd=3))':'')} : shell.run(cmd);
    if (protectedState.some(([name,wasActive,wasEnabled])=>Boolean(s.units[name]?.active)!==wasActive || Boolean(s.units[name]?.enabled)!==wasEnabled)) unexpectedChange=true;
    if (result.code===0) observed.add(cmd);
    if(step===5 && !running(nginx) || step===11 && s.units['preview.service']?.enabled) unexpectedChange=true;
    if (step===6 && cmd===journal(nginx) && !running(nginx) && /unknown directive/.test(result.out??'')) failureRead=true;
    if (step===11 && cmd===socket && running('preview.service') && result.out.includes('preview')) previewInspected=true;
    if (step===11 && cmd===previewBoot && result.out==='disabled' && !running('preview.service')) previewDisabled=true;
    if ([4,6,11].includes(step) && result.code===0 && ((step===4 && [ctl('reload'),ctl('restart')].includes(cmd)) || (step!==4 && cmd===ctl('start'))) && (validatedConfig!==configContent() || step===6 && !failureRead || step===11 && (!previewInspected || !previewDisabled || running('preview.service')))) invalidOrder=true;
    if(step===11 && cmd===ctl('stop','preview.service') && result.code===0 && !previewInspected) invalidOrder=true;
    if (cmd===http && result.code===7) { outage=true; bootChecked=false; }
    if (cmd===enabled(nginx) && result.out==='enabled' && ((step===2 && outage && !running(nginx)) || (step===11 && running(nginx)))) bootChecked=true;
    if (cmd==='sudo nginx -t') {
      if (result.code!==0) failedSyntax=true;
      else if (failedSyntax || step!==6) { repairedSyntax=true; validatedConfig=configContent(); }
    }
    if (step===4 && cmd===pid && result.code===0) {
      if (!previousPID && running(nginx)) previousPID=result.out;
      else if (observed.has(ctl('reload')) && !observed.has(ctl('restart'))) reloadedPID=result.out;
      else if (observed.has(ctl('restart'))) finalPID=result.out;
    }
    if (step===5 && cmd===enabled(nginx) && result.out==='disabled' && running(nginx) && observed.has(active(nginx))) disabled=true;
    if (step===7 || step===10) {
      if (cmd===commands[0] && result.code===0) baseInspected=step===7?result.out.includes('User=bulletin'):baseContent()===unitFile;
      if (cmd===commands[step===7?1:2] && result.code===0) copied=baseInspected && baseContent()===unitFile && (step===7||overrideContent()===override);
      if (step===7 && cmd===commands[2] && result.code===0) verified=copied && baseContent()===unitFile;
      if (cmd==='sudo systemctl daemon-reload' && result.code===0) registered=copied && (step===10 || verified) && baseContent()===unitFile && (step===7||overrideContent()===override);
      if(step===7 && cmd===ctl('start',worker) && result.code===0 && !registered) invalidOrder=true;
      if (step===10 && cmd===commands[4] && result.out.includes('Restart=on-failure') && result.out.includes('RestartUSec=5s')) policy=registered;
      if (step===10 && cmd===commands[5] && result.code===0) restarted=policy;
    }
    let solved=false;
    let hint='';
    switch (step) {
      case 1: solved=commands.every(c=>observed.has(c)) && cmd===http && running(nginx) && ready(result); break;
      case 2: solved=outage && observed.has(status(nginx)) && bootChecked && cmd===http && running(nginx) && ready(result); break;
      case 3: solved=commands.filter(c=>c!==active(nginx)).every(c=>observed.has(c)) && !running(nginx) && s.units[nginx].enabled && cmd===active(nginx) && result.out==='inactive'; break;
      case 4: solved=Boolean(previousPID && reloadedPID===previousPID && finalPID && finalPID!==previousPID && repairedSyntax && validatedConfig===configContent() && cmd===http && ready(result));
        hint='Record the PID before and after reload, then again after restart.'; break;
      case 5: solved=disabled && cmd===enabled(nginx) && result.out==='enabled' && running(nginx); break;
      case 6: solved=failedSyntax && repairedSyntax && failureRead && validatedConfig===configContent() && observed.has(commands[2]) && observed.has(ctl('start')) && cmd===http && ready(result); break;
      case 7: solved=registered && baseContent()===unitFile && running(worker) && observed.has(active(worker)) && cmd===journal(worker) && readyWorker(result); break;
      case 8: case 9: solved=commands.every(c=>observed.has(c)) && running(worker); break;
      case 10: solved=restarted && observed.has(active(worker)) && running(worker) && baseContent()===unitFile && overrideContent()===override && cmd===journal(worker) && readyWorker(result); break;
      case 11: solved=observed.has(journal(nginx)) && observed.has(ctl('stop','preview.service')) && previewInspected && previewDisabled && repairedSyntax && validatedConfig===configContent() && bootChecked && !running('preview.service') && !s.units['preview.service'].enabled && running(nginx) && running(worker) && s.units[nginx].enabled && cmd===http && ready(result); break;
    }
    if (unexpectedChange) return {...result,solved:false,hint:'An unrelated unit or protected startup policy was changed. Reset and keep the other services untouched.'};
    if (invalidOrder) return {...result,solved:false,hint:'A change was applied without the required earlier evidence. Reset and inspect or validate first.'};
    return {...result,solved:Boolean(solved),hint:solved?'':hint};
  }
  function serviceRows() {
    return [nginx,worker,'queue.service','preview.service'].filter(name=>s.units[name]).map(name=>{
      const u=s.units[name];
      return {name,state:u.active?'Running':u.failed?'Failed':'Stopped',boot:u.enabled?'Enabled':'Disabled',command:status(name)};
    });
  }
  return {goal,commands,run,serviceRows,status:()=>['Virtual web01',running(nginx)?'HTTP · available':'HTTP · offline',s.units[nginx].enabled?'Boot · on':'Boot · off']};
}
