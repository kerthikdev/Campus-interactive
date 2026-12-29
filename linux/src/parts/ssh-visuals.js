// Dedicated SSH diagrams for the fictional training host. All moving objects
// represent concepts, not connections, key generation or transfers on this Mac.
import { draw } from './worlds.js';
import { ramp, tell } from './art.js';

const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',blue='#9ccaff',gold='#ffdf94',rose='#ffb4a9',muted='#577087';
const each=4600,second=9400,duration=15000;
const phase=t=>t>=second?2:t>=each?1:0;
const points=[-222,0,222];
const white='#f3f8fd';
const phaseLabel=v=>String(v).replace('|',' → ');

function frame(part,k){
  const D=draw(k),w=D.world('#e4edf8','#b9cde7',['#a6bdcf','#7397b5'],143);
  D.R(w,-305,-208,610,49,ink,11);
  D.X(w,0,-176,part.label,'xl');
  const cap=D.cap(), selectable=[];
  const note=D.pill(w,0,101,'',{size:'head',tone:ink,colour:paper});
  function pick(item,i,description,short){
    const title=phaseLabel(part.visual[i+1]);
    const badge=D.pill(w,points[i],139,short??title,{size:(short??title).length>17?'sm':'head',tone:paper,colour:ink});
    k.info(item,title,description);
    (item.g??item).dataset.explorePhase=String(i);
    selectable.push({badge,item,i});
  }
  function finish(captions,notes,paint){
    if(selectable.length!==3)throw new Error('SSH scene needs three phase hotspots: '+part.scene);
    return [duration,t=>{
      const i=phase(t);
      selectable.forEach(({badge,i:n})=>D.paint(badge.r,i===n?gold:paper));
      note.set(notes[i]);
      paint(i,t);
      tell(cap,t,captions.map((text,n)=>[[0,each,second][n],text]));
      k.look=0;
    },duration*.82];
  }
  return {D,w,k,part,pick,finish};
}

function laptop(D,w,x,y,lines=['$ ssh','client']){
  const g=D.g(w,x,y);
  D.F(g.g,'M-85 49H85L70 62H-70Z','#254b6466');
  D.R(g.g,-69,-65,138,94,'navy',8);
  D.R(g.g,-60,-56,120,75,ink,4);
  D.O(g.g,0,-60,2,mint);
  D.X(g.g,0,-27,lines[0],'head',mint);
  D.X(g.g,0,-4,lines[1],'head',paper);
  D.P(g.g,'M-71 27H71L86 43H-86Z','steel');
  D.R(g.g,-27,32,54,5,'dark',2);
  return g;
}

function server(D,w,x,y,tag='lab-server'){
  const g=D.g(w,x,y);
  D.F(g.g,'M-68 64H68L53 72H-53Z','#254b6444');
  D.R(g.g,-57,-70,114,132,'navy',11);
  for(let j=0;j<3;j++){
    const row=-59+j*40;
    D.R(g.g,-47,row,94,32,'steel',5);
    D.R(g.g,-38,row+7,54,17,ink,3);
    D.L(g.g,'M-31 '+(row+13)+'h38M-31 '+(row+19)+'h29','#a9e6c9',2);
    D.O(g.g,36,row+16,4,mint);
  }
  D.X(g.g,0,81,tag,'head',ink);
  return g;
}

function lock(D,p,x=0,y=0,colour='amber'){
  const g=D.g(p,x,y);
  D.L(g.g,'M-19 -6V-23Q-19 -46 0 -46Q19 -46 19 -23V-6',ink,7);
  D.R(g.g,-32,-10,64,45,colour,8);
  D.O(g.g,0,6,6,'dark');
  D.L(g.g,'M0 10V21',ink,5);
  return g;
}
function key(D,p,x,y,colour='amber'){
  const g=D.g(p,x,y);
  D.O(g.g,-29,0,21,colour);
  D.O(g.g,-29,0,8,ink);
  D.P(g.g,'M-9 -9H43V0H33V12H21V3H9V10H-9Z',colour);
  D.L(g.g,'M-6 -4H38','#725c37',1.5);
  return g;
}
function file(D,p,x,y,title,detail,colour='white'){
  const g=D.g(p,x,y),page=D.paper(g.g,95,101,colour,3);
  D.X(g.g,0,30,title,'head',ink);
  D.X(g.g,0,62,detail,'head',ink);
  return g;
}
function directory(D,p,x,y,title,detail){
  const g=D.g(p,x,y),f=D.folder(g.g,'amber');
  f.move(0,0,1.34);
  D.X(g.g,0,46,title,'head',ink);
  D.X(g.g,0,66,detail,'sm',ink);
  return g;
}
function account(D,p,x,y,title,sub){
  const g=D.g(p,x,y);
  D.O(g.g,0,-1,37,'blue');
  D.O(g.g,0,-13,12,'skin');
  D.P(g.g,'M-24 22Q-23 -2 0 -3Q23 -2 24 22Z','navy');
  D.X(g.g,0,55,title,'lg',ink);
  D.X(g.g,0,75,sub,'head',ink);
  return g;
}
function arrow(D,p,x1,x2,y,tone=muted,dash=''){
  const a=x2>x1?1:-1;
  return D.L(p,'M'+x1+' '+y+'H'+x2+'m'+(-a*9)+' -7l'+(a*9)+' 7l'+(-a*9)+' 7',tone,3,dash);
}
function tube(D,w){
  D.R(w,-144,-15,288,38,'white',18);
  D.L(w,'M-138 4H138','#52708e',2,'7 6');
  const g=D.g(w,0,-48),l=lock(D,g.g);l.move(0,-13,.62);
  D.X(g.g,0,31,'Encrypted','head',ink);
  return g;
}
function packet(D,w,colour='teal'){
  const g=D.g(w),body=D.R(g.g,-19,-10,38,20,colour,4);
  D.L(g.g,'M-13 -4l6 5-6 5M0 6h13',ink,2);
  return g;
}
function check(D,p,x,y){
  const g=D.g(p,x,y);
  D.O(g.g,0,0,18,'green');
  D.L(g.g,'M-9 0L-3 7L10 -9',ink,4);
  return g;
}
function blink(D,k,item,on){k.vis(item,on?1:0);}
function connectScene(part,k,mode){
  const b=frame(part,k),{D,w}=b;
  const client=laptop(D,w,-222,-31,mode==='recap'?['$ ssh -G','lab-server']:['$ ssh','client']);
  const remote=server(D,w,222,-40);
  const lockItem=tube(D,w),token=packet(D,w);
  const accountMark=D.g(remote.g,46,-32);
  D.O(accountMark.g,0,0,19,'blue');
  D.O(accountMark.g,0,-6,6,'skin');
  D.P(accountMark.g,'M-12 13Q-12 1 0 0Q12 1 12 13Z','navy');
  const localInfo=D.pill(w,-222,44,'Local lookup',{size:'head',tone:paper,colour:ink});
  const userResult=D.pill(w,222,67,'whoami → trainee',{size:'sm',tone:paper,colour:ink});
  b.pick(client,0,mode==='remote'?'The client sends the quoted read-only command to the authenticated destination.':'ssh -G reads effective client settings locally. It does not authenticate or establish a connection.','SSH client');
  b.pick(lockItem,1,'An actual SSH session authenticates the server key and protects command traffic. It is not opened by ssh -G.','Encrypted SSH');
  b.pick(remote,2,'A remote command runs using the selected remote user after authentication. Server name and account name are independent.','Remote account');
  const captions=mode==='recap'?['Inspect the local host alias first.','Authenticate the intended host before connecting.','The remote whoami result is trainee.']:['Start on the client, not the remote shell.','After authentication, commands travel encrypted.','whoami confirms the selected remote user.'];
  const notes=mode==='recap'?['ssh -G · local lookup only','Conceptual authenticated transport','Verify remote identity: trainee']:['Read-only virtual command','Encrypted route · no real socket','Read-only result identifies the account'];
  return b.finish(captions,notes,(i,t)=>{
    k.vis(accountMark,i===2?1:.12);
    k.vis(localInfo,i===0?1:0);k.vis(userResult,i===2?1:0);
    const sent=ramp(t,each-900,each+1600),returned=ramp(t,second-1000,second+1800);
    token.move(-141+282*(returned?1-returned:sent),4);
    k.vis(token,(mode==='recap'&&i===0)?0:(sent>0&&returned<1?1:0));
  });
}

function transport(part,k){
  const b=frame(part,k),{D,w}=b;
  const client=laptop(D,w,-222,-20,['$ ssh -G','lab-server']);
  const remote=server(D,w,222,-40);
  D.L(w,'M-140 8H140',muted,3,'7 8');
  const bridge=D.g(w,0,4);
  const l=lock(D,bridge.g,0,-15,'steel');
  D.X(bridge.g,0,44,'Not opened','head',ink);
  const config=D.term(w,-300,34,156,2);
  config.set(0,'host lab-server');config.set(1,'port 22');
  const status=D.pill(w,222,67,'Not contacted',{size:'head',tone:paper,colour:ink});
  b.pick(client,0,'ssh -G prints the effective SSH client configuration and exits. No connection is attempted.','Local client');
  b.pick(bridge,1,'SSH can encrypt a real connection after authentication. This dashed path is only a conceptual future connection.','No tunnel opened');
  b.pick(remote,2,'Hostname and port are printed values, not evidence the server responded.','Server untouched');
  return b.finish(
    ['Inspect effective client settings locally.','The encrypted path would exist only after connection.','ssh -G never contacts this server.'],
    ['Configuration lookup · local only','Dashed path means conceptual only','No remote transport or authentication'],
    (i,t)=>{k.vis(config,i===0||i===2?1:.35);k.vis(status,i===2?1:.65);k.vis(l,i===1?1:.55);});
}
function identity(part,k){
  const b=frame(part,k),{D,w}=b;
  const host=D.g(w,-222,-30);
  const s=server(D,host.g,0,-7,'');
  s.move(0,-7,.72);
  key(D,host.g,0,47,'amber');D.X(host.g,0,75,'Server key','head',ink);
  const user=D.g(w,0,-29);
  const computer=laptop(D,user.g,0,-12,['Client','private key']);
  computer.move(0,-12,.78);
  const privateKey=key(D,user.g,-12,46,'violet');privateKey.move(-12,46,.66);
  const privateLock=lock(D,user.g,42,30,'steel');privateLock.move(42,30,.35);
  D.X(user.g,0,74,'Private stays here','head',ink);
  const trust=file(D,w,222,-30,'known_hosts','Host key record','white');
  const verified=check(D,trust.g,41,-47);
  b.pick(host,0,'The remote server proves its identity using a host private key. The client knows the corresponding public host key.','Server identity');
  b.pick(user,1,'The user private key stays on the client and proves the account identity. It is separate from the host key.','User identity');
  b.pick(trust,2,'ssh-keygen -F looks up a stored known_hosts record locally. Compare the host fingerprint using an independent trusted source.','Verify trust');
  return b.finish(['Host keys identify a server.','User keys identify a remote account.','Read the known_hosts record; verify independently.'],
    ['Server key and user key are distinct','Client private key never travels','Stored host record is not a fresh connection'],
    (i,t)=>{const q=ramp(t,second,second+800);verified.move(41,-47,.6+.4*q);k.vis(verified,i===2?1:.15);});
}
function destination(part,k){
  const b=frame(part,k),{D,w}=b;
  const terminal=D.term(w,-284,-145,568,1);
  terminal.set(0,'$ ssh -G trainee@192.0.2.10');
  const who=account(D,w,-222,-4,'trainee','Remote account');
  const host=server(D,w,0,-18,'192.0.2.10');
  const port=D.g(w,222,-21);
  D.R(port.g,-49,-48,98,100,'steel',14);D.R(port.g,-32,-28,64,58,ink,7);
  D.X(port.g,0,12,'22','huge',mint);D.X(port.g,0,74,'TCP port','head',ink);
  b.pick(who,0,'The user before @ selects the remote account to authenticate as.','User · trainee');
  b.pick(host,1,'The host address selects the remote destination; 192.0.2.10 is a documentation address in this simulation.','Destination host');
  b.pick(port,2,'The effective configuration shows port 22 unless a different port is configured. ssh -G does not open it.','Port · 22');
  return b.finish(['The username selects a remote account.','The address selects the intended server.','The port is a configuration value only.'],
    ['Account · trainee','Host · 192.0.2.10','TCP port 22 · not contacted'],(i,t)=>{
      terminal.set(0,i===0&&t<1000?'$ ssh -G trainee@192.0.2.10':['user trainee','hostname 192.0.2.10','port 22'][i],i===0&&t<1000?mint:paper);
    });
}
function keyPair(part,k){
  const b=frame(part,k),{D,w}=b;
  const gen=laptop(D,w,-222,-25,['$ ssh-keygen','ed25519']);
  const priv=D.g(w,0,-24);
  D.R(priv.g,-58,-56,116,106,'navy',10);
  const privateKey=key(D,priv.g,0,-16,'violet');
  const safe=lock(D,priv.g,0,25,'steel');safe.move(0,25,.5);
  D.X(priv.g,0,74,'training','head',ink);
  const pub=D.g(w,222,-24);
  const pubfile=D.paper(pub.g,96,104,'white',2);pubfile.move(0,-2);
  const publicKey=key(D,pub.g,0,5,'teal');publicKey.move(0,5,.62);
  D.X(pub.g,0,74,'training.pub','head',ink);
  D.L(w,'M-141 -23H-62M58 -23H167',muted,3,'7 6');
  b.pick(gen,0,'Key generation creates two related files locally. No SSH session, server registration or copy occurs.','Key pair locally');
  b.pick(priv,1,'The private key is protected by permissions and ideally a passphrase. Do not share it.','Private key');
  b.pick(pub,2,'The public key can be registered in the authorized remote account through an approved process. Generation does not register it.','Public key');
  return b.finish(['Generate the pair on the client.','Keep training private; use a passphrase.','training.pub may be registered through an approved process.'],
    ['Two related files · local generation','Private file · never leaves client','Share only the public file'],
    (i,t)=>{privateKey.move(0,-16,.7+.3*ramp(t,each,each+850));publicKey.move(0,5,.4+.22*ramp(t,second,second+850));k.vis(privateKey,i>0?1:.25);k.vis(publicKey,i===2?1:.25);});
}
function permissionGrid(D,w,x,y,filename,mode,cells,colour){
  const g=D.g(w,x,y);
  D.R(g.g,-76,-61,152,125,'white',10);
  D.X(g.g,0,-41,filename,'head',ink);
  D.X(g.g,0,-13,mode,'big',ink);
  ['Owner','Group','Other'].forEach((v,i)=>{
    const row=13+i*22;
    D.X(g.g,-65,row,v,'sm',ink,'start');
    D.R(g.g,8,row-14,56,18,cells[i]==='---'?'steel':colour,4);
    D.X(g.g,36,row,cells[i],'sm',ink);
  });
  return g;
}
function keyVerify(part,k){
  const b=frame(part,k),{D,w}=b;
  const privateMode=permissionGrid(D,w,-222,-31,'training','600',['rw-','---','---'],'teal');
  const publicMode=permissionGrid(D,w,0,-31,'training.pub','644',['rw-','r--','r--'],'blue');
  const fp=D.g(w,222,-31);
  D.P(fp.g,'M-47 -55H32L47 -40V55H-47Z','white');
  D.P(fp.g,'M32 -55V-40H47Z','steel');
  D.X(fp.g,0,-32,'SHA256','head',ink);
  const digest=Array.from({length:4},(_,i)=>D.L(fp.g,'M-32 '+(-13+i*10)+'h'+(i%2?48:63),muted,3));
  D.X(fp.g,0,45,'Compare','head',ink);
  const checkMark=check(D,fp.g,42,-42);
  b.pick(privateMode,0,'chmod 600 allows only the owner to read and write the private key. Group and other access are absent.','Private 600');
  b.pick(publicMode,1,'644 is a typical public-file mode, shown as an example here. It is not proven by chmod 600 on the private file.','Public 644');
  b.pick(fp,2,'ssh-keygen -lf prints a compact digest of the public key to compare independently. No private credential is displayed.','Fingerprint');
  return b.finish(['Owner reads and writes the private file.','Typical public-key permissions permit reading.','Compare the public fingerprint, not its secret.'],
    ['Private file · owner only','Public 644 · illustrative example','Fingerprint is a comparison aid'],
    (i,t)=>{digest.forEach((line,n)=>k.vis(line,i===2?.2+.8*ramp(t,second+n*150,second+n*150+500):.15));k.vis(checkMark,i===2?1:.15);});
}
function transfer(part,k,isSftp){
  const b=frame(part,k),{D,w}=b;
  const source=file(D,w,-222,-35,'report.txt','Local · 128 B');
  const middle=tube(D,w);
  const remote=directory(D,w,222,-35,'incoming','Remote folder');
  const copied=D.paper(remote.g,34,45,'white',1);copied.move(24,-9);
  const networkPacket=packet(D,w,'teal');
  const bar=D.g(w,0,59),track=D.R(bar.g,-82,-5,164,10,'steel',5),fill=D.R(bar.g,-82,-5,0,10,'teal',5);
  const pct=D.X(bar.g,0,28,'0%','head',ink);
  b.pick(source,0,'The local report remains here after an upload. The command names the intended destination explicitly.','Local report');
  b.pick(middle,1,isSftp?'SFTP put uploads through the authenticated encrypted SSH session. It does not download or move the source.':'scp transfers the file through an authenticated encrypted SSH session. The source is not removed.','Encrypted upload');
  b.pick(remote,2,'The remote incoming directory contains the copied file after successful transfer. Verify the exact remote path independently.','Remote file');
  return b.finish(['Start with the local file and confirm the target.',isSftp?'put sends the file from local to remote.':'scp sends the selected file over SSH.','The remote copy appears; the original is retained.'],
    ['Source file remains on client','Represented ciphertext moves toward remote','Remote file shown after success'],
    (i,t)=>{
      const q=ramp(t,each-1000,second+350);
      networkPacket.move(-140+280*q,4);k.vis(networkPacket,q>0&&q<1?1:0);
      fill.setAttribute('width',(164*q).toFixed(1));pct.set(Math.round(q*100)+'%');
      k.vis(copied,i===2&&q>=.8?1:.1);
    });
}
function verifyFile(part,k,recap=false){
  const b=frame(part,k),{D,w}=b;
  const source=file(D,w,-222,-29,'report.txt','Copy expected');
  const centre=recap?account(D,w,0,-24,'trainee','Remote owner'):laptop(D,w,0,-20,['$ ssh','ls -l …']);
  const dest=D.g(w,222,-26);
  const f=D.paper(dest.g,95,108,'white',2);
  D.X(dest.g,0,24,'report.txt','head',ink);
  D.X(dest.g,0,46,'128 bytes','head',ink);
  const found=check(D,dest.g,44,-45);
  const tag=D.pill(w,222,52,'Path verified',{size:'sm',tone:paper,colour:ink});
  b.pick(source,0,'A successful transfer creates an expected remote path. File size is useful evidence, but is not a cryptographic integrity check.','Expected report');
  b.pick(centre,1,recap?'The listing is under the intended trainee account. Keep permissions and account scope distinct from the server identity.':'Quote ls -l ~/incoming/report.txt as the remote command so the originating shell does not expand tilde locally.','Inspect remote');
  b.pick(dest,2,'The remote listing confirms the expected file and size in the fictional lab. Compare a checksum when integrity matters.','Listing evidence');
  return b.finish(['Know the expected report and destination.',recap?'Confirm the authorized remote account.':'Send the quoted read-only listing command.','The remote listing shows report.txt and 128 bytes.'],
    ['Expected artifact · unchanged local source',recap?'Remote account · trainee':'Remote tilde stays quoted until remote shell','Path and size confirmed · not checksum'],
    (i,t)=>{found.move(44,-45,.6+.4*ramp(t,second,second+650));k.vis(found,i===2?1:.15);k.vis(tag,i===2?1:.35);});
}
function sftpListing(part,k){
  const b=frame(part,k),{D,w}=b;
  const session=laptop(D,w,-222,-22,['sftp>','batch file']);
  const local=directory(D,w,0,-26,'/home/alex','lpwd · client');
  const remote=directory(D,w,222,-26,'/home/trainee','pwd · remote');
  const localFile=D.paper(local.g,30,38,'white',1);localFile.move(20,2);
  const remoteFile=D.paper(remote.g,30,38,'white',1);remoteFile.move(20,2);
  const l=D.pill(w,0,73,'Local folder',{size:'head',tone:paper,colour:ink});
  const r=D.pill(w,222,73,'Remote folder',{size:'head',tone:paper,colour:ink});
  b.pick(session,0,'SFTP prompts or batch files contain commands for the authenticated virtual SSH filesystem session.','SFTP session');
  b.pick(local,1,'lpwd reports the client working directory, here /home/alex. The local location is independent of the remote path.','Local · lpwd');
  b.pick(remote,2,'pwd in SFTP reports the server working directory, here /home/trainee. Listing it does not upload a file.','Remote · pwd');
  return b.finish(['An SFTP batch file holds prompt commands.','lpwd shows the local client directory.','pwd shows the remote server directory.'],
    ['Separate virtual prompt · read-only','Local path · /home/alex','Remote path · /home/trainee'],
    (i,t)=>{D.paint(l.r,i===1?gold:paper);D.paint(r.r,i===2?gold:paper);localFile.move(20,2-4*Math.sin(ramp(t,each,each+750)*Math.PI));remoteFile.move(20,2-4*Math.sin(ramp(t,second,second+750)*Math.PI));});
}
function alias(part,k){
  const b=frame(part,k),{D,w}=b;
  const config=file(D,w,-222,-28,'~/.ssh/config','Host lab-server');
  const host=server(D,w,0,-30,'192.0.2.10');
  const who=account(D,w,222,-21,'trainee','Remote account');
  const line1=D.L(w,'M-167 -26H-65',muted,3,'5 6'),line2=D.L(w,'M65 -26H175',muted,3,'5 6');
  b.pick(config,0,'Host lab-server is an alias in the local configuration. ssh -G expands the effective options without connecting.','Local alias');
  b.pick(host,1,'HostName is the actual address or hostname selected by the alias; it is not the account or private key.','Actual destination');
  b.pick(who,2,'User selects the account. IdentityFile and IdentitiesOnly determine key selection, without changing the server.','Selected user');
  return b.finish(['Read the alias in local configuration.','HostName supplies the actual destination.','User supplies the intended account.'],
    ['Configuration alias · local file','Resolved target · not contacted','Remote user value · not authenticated'],
    i=>{line1.style.opacity=i>=1?'1':'.35';line2.style.opacity=i===2?'1':'.35';});
}
function policy(part,k){
  const b=frame(part,k),{D,w}=b;
  const config=file(D,w,-222,-30,'sshd_config','Saved policy');
  const syntax=D.g(w,0,-25);
  D.O(syntax.g,-8,-10,38,'blue');D.O(syntax.g,-8,-10,27,paper);D.L(syntax.g,'M20 17L54 51',ink,9);
  const ok=check(D,syntax.g,-8,-10);
  D.X(syntax.g,0,76,'sshd -t','head',ink);
  const effective=D.g(w,222,-25);
  D.R(effective.g,-92,-63,184,110,ink,9);
  D.X(effective.g,0,-42,'sshd -T','head',mint);
  D.X(effective.g,-81,-18,'root login','head',paper,'start');
  D.X(effective.g,70,-18,'no','head',mint);
  D.X(effective.g,-81,10,'password login','head',paper,'start');
  D.X(effective.g,70,10,'no','head',mint);
  D.L(effective.g,'M-80 25H80',muted,2);
  D.X(effective.g,0,40,'Effective policy','head',mint);
  const unchanged=D.pill(w,222,52,'Daemon unchanged',{size:'sm',tone:paper,colour:ink});
  b.pick(config,0,'The daemon reads its configuration and includes. Review the intended settings before any approved change.','Read config');
  b.pick(syntax,1,'sshd -t validates syntax and exits; no service restart or configuration edit takes place.','Syntax check');
  b.pick(effective,2,'sshd -T prints effective settings; the example filters root login and password login policy. It does not restart the daemon.','Effective policy');
  return b.finish(['Review the saved SSH daemon configuration.','sshd -t validates syntax without restarting.','sshd -T reports effective login policy.'],
    ['Configuration read · no edit','Syntax checked · no restart','Effective policy inspected · daemon unchanged'],
    (i,t)=>{ok.move(-8,-10,.5+.5*ramp(t,each,each+750));k.vis(ok,i>=1?1:.15);k.vis(effective,i===2?1:.55);k.vis(unchanged,i===2?1:.25);});
}

const renderers={
  'ssh-1-1':transport,'ssh-1-2':identity,
  'ssh-2-1':destination,'ssh-2-2':(p,k)=>connectScene(p,k,'remote'),
  'ssh-3-1':keyPair,'ssh-3-2':keyVerify,
  'ssh-4-1':(p,k)=>transfer(p,k,false),'ssh-4-2':(p,k)=>verifyFile(p,k,false),
  'ssh-5-1':sftpListing,'ssh-5-2':(p,k)=>transfer(p,k,true),
  'ssh-6-1':alias,'ssh-6-2':policy,
  'ssh-7-1':(p,k)=>connectScene(p,k,'recap'),'ssh-7-2':(p,k)=>verifyFile(p,k,true),
};
export function sshScene(part,k){
  const renderer=renderers[part?.scene];
  return renderer?renderer(part,k):null;
}
