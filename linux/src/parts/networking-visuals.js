// Networking training diagrams: all traffic and observations are symbolic.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#233b55', paper='#fffaf0', gold='#ffdf94', mint='#a9e6c9', rose='#ffb4a9';
const beats=[0,4600,9400], duration=15000;
const at=t=>t<beats[1]?0:t<beats[2]?1:2;
const descriptions={
 'networking-1-1':['Kernel controls the administrative state of the NIC.','The enabled eth0 adapter reports LOWER_UP when it senses carrier.','Carrier is present, but no application was tested.'],
 'networking-1-2':['eth0 attaches this host to a network. Loopback stays inside.','192.168.1.20 identifies the local interface.','A /24 prefix matches the first 24 address bits.'],
 'networking-2-1':['The connected /24 is more specific than default.','For 203.0.113.20, select the default next hop 192.168.1.1.','eth0 is the outgoing interface in this route.'],
 'networking-2-2':['Ask the kernel to look up this destination.','The matching route selects the gateway.','The result reports eth0 and the source address; no packet was sent.'],
 'networking-3-1':['NetworkManager manages network profiles.','The lab profile holds saved settings.','The device has independent live state.'],
 'networking-3-2':['Save autoconnect in the intended profile.','Activation applies a profile to a device.','Inspect saved policy and verify the live IP separately.'],
 'networking-4-1':['Hostname is local machine identity.','NSS consults local files first in this example.','DNS is a separate name source, not created by changing hostname.'],
 'networking-4-2':['Request the IP for bulletin.example.test.','NSS checks files, then DNS in this example.','The resolved IPv4 address is returned to the application.'],
 'networking-5-1':['One ICMP echo request leaves the client.','The remote host receives it and sends a matching reply.','Round-trip time is measured when that reply returns.'],
 'networking-5-2':['curl -I makes an HTTP HEAD request.','The web endpoint handles the application request.','HTTP 200 and headers prove this endpoint responded.'],
 'networking-6-1':['TTL 1 expires at the first router, which replies.','TTL 2 expires at the second router; the reply is missing.','TTL 3 reaches the destination, which replies.'],
 'networking-6-2':['The first gateway replied to a traceroute probe.','No reply from hop 2 does not prove forwarding stopped.','The destination replied; route get identifies only the local first hop.'],
 'networking-7-1':['TCP is the transport protocol.','LISTEN means the socket waits for connection attempts.','0.0.0.0:22 binds all local IPv4 addresses.'],
 'networking-7-2':['The established peer has an ephemeral source port.','LISTEN and ESTAB are distinct sockets.','ss -p identifies the owning sshd process when permitted.'],
 'networking-8-1':['Inspect link state without changing the interface.','Confirm the address and connected prefix.','Check gateway selection before a remote test.'],
 'networking-8-2':['Inspect the ICMP probe result separately.','Make the HTTP check needed by the application.','Record both observations; only HTTP tests the web service.'],
};
function base(k,part){
 const D=draw(k),w=D.world('#e4f1fa','#b7d8eb',['#9ebdc9','#7298aa'],155),cap=D.cap();
 D.R(w,-310,-208,620,43,ink,11);D.X(w,0,-180,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>v.replace('|',' · '));
 const checkpoint=labels.map((label,i)=>{
  const g=D.g(w,(i-1)*207,139),bg=D.R(g.g,-99,-22,198,44,paper,9);
  const bits=label.split(' · ');
  D.O(g.g,-82,-3,9,'steel');D.X(g.g,-82,1,String(i+1),'sm',ink);
  D.X(g.g,10,bits.length>1?-3:4,bits[0],'head',ink);
  if(bits[1])D.X(g.g,10,13,bits[1],'sm',ink);
  k.info(g,label,descriptions[part.scene][i]);g.g.dataset.explorePhase=String(i);
  return bg;
 });
 const status=D.pill(w,0,92,'',{size:'head',tone:ink,colour:paper});
 return {D,w,k,part,status,finish(render){return [duration,t=>{
  const i=at(t),p=ramp(t,beats[i]+100,beats[i]+2600);
  checkpoint.forEach((bg,j)=>D.paint(bg,j===i?gold:paper));render(i,p,t);
  tell(cap,t,labels.map((v,j)=>[beats[j],v]));k.look=0;
 },12400]}};
}
function device(D,w,x,y,label,detail,mode='pc'){
 const g=D.g(w,x,y);
 D.O(g.g,0,49,70,'steel',12);
 if(mode==='router'){
  D.R(g.g,-60,-25,120,53,'navy',10);D.L(g.g,'M-41 -26v-25M41 -26v-25',ink,5);
  for(let n=0;n<5;n++)D.R(g.g,-43+n*20,-7,13,12,'dark',3);
  for(let n=0;n<3;n++)D.O(g.g,-25+n*24,15,4,mint);
 }else if(mode==='server'){
  for(let n=0;n<3;n++){D.R(g.g,-47,-45+n*27,94,23,'steel',5);D.O(g.g,-34,-34+n*27,4,mint);D.L(g.g,'M-15 '+(-34+n*27)+'h43',ink,3);}
 }else{
  D.R(g.g,-58,-45,116,81,ink,8);D.R(g.g,-49,-36,98,60,'navy',4);
  D.L(g.g,'M-31 -18l10 9 -10 9M-12 1h24',mint,4);D.L(g.g,'M0 36v8M-30 46h60',ink,5);
 }
 D.X(g.g,0,67,label,'head',ink);D.X(g.g,0,83,detail,'sm',ink);
 return g;
}
function arrow(D,w,x1,y1,x2,y2,tone=ink,dash=''){
 const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
 return D.L(w,`M${x1} ${y1}L${x2} ${y2}m${-9*ux+5*uy} ${-9*uy-5*ux}L${x2} ${y2}l${-9*ux-5*uy} ${-9*uy+5*ux}`,tone,3,dash);
}
function packet(D,w,text,tone='amber'){
 const g=D.g(w);D.R(g.g,-37,-14,74,28,tone,6);const lab=D.X(g.g,0,5,text,'head',ink);
 return {g,label:lab,move:(x,y)=>g.move(x,y)};
}
function linkAddress(b){
 const {D,w,k,part,status}=b,link=part.scene.endsWith('1-1'),recap=part.scene.endsWith('8-1');
 const host=D.g(w,-165,-36);D.R(host.g,-107,-105,214,162,'navy',12);
 D.R(host.g,-94,-90,188,122,paper,8);D.X(host.g,0,-66,'Linux host','xl',ink);
 const kernel=D.R(host.g,-79,-53,158,30,'blue',5);D.X(host.g,0,-33,'Kernel','head',ink);
 D.L(host.g,'M0 -23v12h-44v13M0 -11h53v13',ink,3);
 const lo=D.R(host.g,-83,2,83,27,'steel',5);D.X(host.g,-42,21,'lo','head',ink);
 const nic=D.R(host.g,8,2,76,27,'steel',5);D.X(host.g,46,21,'eth0','head',ink);
 D.X(host.g,0,47,'127.0.0.1 · loopback','sm');
 D.L(w,'M-81 -20H127',ink,6);const wire=D.L(w,'M-81 -20H127','#2eaa86',3);
 const route=device(D,w,199,-22,'Gateway','192.168.1.1','router');
 const dot=D.O(w,-81,-20,7,'teal');const addr=D.pill(w,66,28,'192.168.1.20/24',{tone:paper,colour:ink,size:'head'});
 const local=D.pill(w,0,-132,'192.168.1.0/24',{tone:paper,colour:ink,size:'head'});
 const carrier=D.pill(w,28,-44,'Carrier detected',{size:'head',tone:mint,colour:ink});
 return b.finish((i,p,t)=>{
  D.paint(kernel,i===0?'amber':'blue');D.paint(nic,i>=1||recap?'teal':'steel');D.paint(lo,!link&&!recap&&i===0?'teal':'steel');
  k.vis(wire,i>0||recap||!link?1:.25);k.vis(dot,i>0||!link||recap?1:.35);
  k.vis(addr,link?0:i>=1?1:.35);k.vis(local,!link&&i===2?1:0);
  k.vis(carrier,link&&i>=1?1:0);
  if(link&&i===1)wire.style.opacity=String(.6+.4*Math.sin(p*Math.PI));
  status.set(link?['Admin state: UP','Carrier: LOWER_UP','Carrier is not a service test'][i]:recap?['Link: UP, LOWER_UP','Address: 192.168.1.20/24','Default via 192.168.1.1'][i]:['lo stays inside the host','eth0: local IPv4 address','/24 identifies the connected network'][i]);
 });
}
function lookup(b){
 const {D,w,k,part,status}=b;
 const table=D.g(w,-90,-44);D.R(table.g,-206,-105,412,170,paper,10);
 D.R(table.g,-195,-94,390,33,ink,5);D.X(table.g,0,-72,'Kernel routing table','lg');
 const rows=['192.168.1.0/24  ·  directly on eth0','0.0.0.0/0  ·  via 192.168.1.1'];
 const cells=rows.map((s,i)=>{const y=-50+i*52,r=D.R(table.g,-195,y,390,43,'steel',6);D.X(table.g,0,y+27,s,'head',ink);return r;});
 D.X(table.g,0,63,'Longest prefix match wins','head',ink);
 const router=device(D,w,217,-21,'Next hop','192.168.1.1','router');
 const target=D.pill(w,65,-145,'Target 203.0.113.20',{size:'head',tone:paper,colour:ink});
 const scan=arrow(D,w,0,-131,-90,-114,'#b16d15','5 5');
 const decision=arrow(D,w,119,-12,155,-12,'#357d71','5 5');
 return b.finish((i,p)=>{
  D.paint(cells[0],i===0?gold:'steel');D.paint(cells[1],i>=1?mint:'steel');k.vis(scan,i===0?1:.3);k.vis(decision,i===2?1:0);
  status.set(['Remote target does not match /24','Default route selects 192.168.1.1','dev eth0 · src 192.168.1.20 · no probe'][i]);
 });
}
function profile(b){
 const {D,w,k,part,status}=b,apply=part.scene.endsWith('3-2');
 const manager=D.g(w,0,-128);D.R(manager.g,-97,-17,194,34,ink,8);D.X(manager.g,0,6,'NetworkManager','lg');
 D.L(w,'M0 -111V-96H-168V-82M0 -96H162V-82',ink,3);
 const doc=D.g(w,-168,-17);D.R(doc.g,-112,-65,224,115,paper,9);D.X(doc.g,0,-43,'Saved profile: lab','lg',ink);D.X(doc.g,0,-15,'type: ethernet','head',ink);
 const val=D.pill(doc.g,0,18,'autoconnect: no',{tone:'steel',colour:ink,size:'head'});
 const live=D.g(w,162,-17);D.R(live.g,-112,-65,224,115,'navy',9);D.X(live.g,0,-43,'Live device eth0','lg');D.R(live.g,-93,-25,186,37,'dark',6);D.X(live.g,0,-1,'192.168.1.20/24','head');D.X(live.g,0,34,'Runtime address','head');
 const applyArrow=arrow(D,w,-56,-17,50,-17,'#268374','4 4');const settings=packet(D,w,'config','teal');
 return b.finish((i,p)=>{
  val.set(apply?'autoconnect: yes':'Saved settings');D.paint(val.r,apply?mint:'steel');
  k.vis(applyArrow,apply&&i>=1?1:.25);k.vis(settings.g,apply&&i===1?1:0);settings.move(-56+106*p,-37);
  status.set(apply?['Saved policy updated first','Activate lab: apply configuration','Check profile and IP separately'][i]:['Manager controls profiles','Saved profile ≠ live device','An inactive profile may still be saved'][i]);
 });
}
function dns(b){
 const {D,w,k,part,status}=b,local=part.scene.endsWith('4-1');
 device(D,w,-220,-32,'Local host','web01');
 const nss=D.g(w,-48,-38);D.R(nss.g,-58,-36,116,72,'navy',8);D.X(nss.g,0,-8,'NSS','xl');D.X(nss.g,0,14,'files → dns','head');
 D.L(w,'M-164 -40H-106M10 -40H55V-108H106M55 -40V12H106',ink,3);
 const hosts=D.g(w,202,-107);D.R(hosts.g,-96,-32,192,64,paper,8);D.X(hosts.g,0,-8,'/etc/hosts','lg',ink);D.X(hosts.g,0,15,local?'Local names':'No matching entry','head',ink);
 const server=D.g(w,202,13);D.R(server.g,-96,-32,192,64,'navy',8);D.X(server.g,0,-8,'DNS resolver','lg');D.X(server.g,0,15,local?'Separate database':'192.0.2.10','head');
 const token=D.ball(w,8,'amber');const response=D.ball(w,8,'teal');
 const legend=D.pill(w,0,56,'Lookup request',{size:'head',tone:paper,colour:ink});
 const name=D.pill(w,-60,-135,local?'hostname = web01':'bulletin.example.test',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{
  const hits=[[-106,-40],[55,-40],[55,-108],[106,-108],[55,-108],[55,12],[106,12]];
  const path=k.route(hits);
  k.vis(token.g,!local&&i<2?1:0);
  if(i===0)token.move(-160+112*p,-40);else token.move(...path.at(p));
  k.vis(response.g,!local&&i===2?1:0);
  legend.set(i===2?'Resolved IP':'Lookup request');k.vis(legend,local?0:1);D.paint(legend.r,i===2?mint:gold);
  const back=k.route([[106,12],[55,12],[55,-40],[-160,-40]]);response.move(...back.at(p));
  status.set(local?['Local machine identity','NSS checks files first','DNS records are managed separately'][i]:['Ask NSS to resolve this name','Check local files, then DNS if needed','Result: 192.0.2.10'][i]);
 });
}
function roundtrip(b){
 const {D,w,k,part,status}=b,http=part.scene.endsWith('5-2'),recap=part.scene.endsWith('8-2');
 device(D,w,-221,-35,'Client','192.168.1.20');device(D,w,221,-35,http||recap?'Web server':'Remote host','203.0.113.20','server');
 arrow(D,w,-160,-76,160,-76);arrow(D,w,160,-10,-160,-10,'#377e73');
 const req=packet(D,w,'request'),res=packet(D,w,'reply','teal');
 const kind=D.pill(w,0,-126,'',{tone:paper,colour:ink,size:'lg'});
 const result=D.pill(w,0,42,'',{tone:paper,colour:ink,size:'head'});
 return b.finish((i,p)=>{
  const h=http||(recap&&i>=1),out=recap?(i===2?1:Math.min(1,p*2)):i===0?p:1,back=recap?(i===2?1:Math.max(0,p*2-1)):i===2?p:0;
  kind.set(h?'HTTP over TCP':'ICMP echo');req.label.set(h?'HEAD':'echo');res.label.set(h?'200 OK':'reply');
  req.move(-152+304*out,-76);res.move(152-304*back,-10);k.vis(req.g,i===2||recap&&p>=.5?0:1);k.vis(res.g,recap?(i===2||p>=.5?1:0):i===2?1:0);
  result.set(h?(i===2?'HTTP/1.1 200 OK':'HEAD checks headers'):(i===2||recap?'1 received · 0% loss':'One bounded probe'));
  status.set(recap?['ICMP test · not HTTP','HTTP confirms the endpoint','Record protocol-specific evidence'][i]:http?['Send HTTP HEAD request','Web endpoint handles the request','200 OK · Content-Type header received'][i]:['Echo request leaves the client','Remote host returns matching reply','Round-trip: 0.1 ms · sample'][i]);
 });
}
function trace(b){
 const {D,w,k,part,status}=b,review=part.scene.endsWith('6-2');
 const xs=[-256,-86,86,256];
 const names=['Client','Hop 1','Hop 2','Target'];
 xs.forEach((x,i)=>{const g=D.g(w,x,-27);D.O(g.g,0,0,40,i===0?'navy':i===3?'teal':'steel');D.L(g.g,'M-22 0H22M14 -8l8 8 -8 8M0 -21V21M-8 13l8 8 8 -8',ink,3);D.X(g.g,0,61,names[i],'head',ink);});
 for(let i=0;i<3;i++)arrow(D,w,xs[i]+41,-27,xs[i+1]-41,-27,ink);
 const probe=packet(D,w,'TTL 1');const reply=packet(D,w,'reply','teal');const silent=D.pill(w,86,-104,'* no reply',{size:'head',tone:rose,colour:ink});
 const tally=D.pill(w,0,62,'',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{
  const x=xs[i+1];probe.label.set('TTL '+Math.max(1,i+1-Math.floor(p*i)));probe.move(xs[0]+(x-xs[0])*p,-84);
  k.vis(probe.g,review?0:1);k.vis(silent,i>=1?1:0);k.vis(reply.g,!review&&i!==1&&p>.8?1:0);reply.move(x+(xs[0]-x)*ramp(p,.8,1),12);
  tally.set(i===0?'192.168.1.1 · reply':i===1?'Hop 2: no response':'203.0.113.20 · reply');
  status.set(review?['First hop: gateway replied','Silent hop is not proof of outage','Local lookup identifies gateway only'][i]:['TTL 1 expires at first router','TTL 2 expires · response absent','TTL 3 reaches the target'][i]);
 });
}
function sockets(b){
 const {D,w,k,part,status}=b,owner=part.scene.endsWith('7-2');
 const g=D.g(w,110,-41);D.R(g.g,-181,-100,362,164,'navy',12);D.X(g.g,0,-73,'Linux kernel sockets','lg');
 const listen=D.R(g.g,-164,-57,328,39,'steel',7);D.X(g.g,0,-33,'LISTEN  0.0.0.0:22','lg',ink);
 const estab=D.R(g.g,-164,-9,328,39,'steel',7);D.X(g.g,0,16,owner?'ESTAB  192.168.1.20:22':'No peer selected','head',ink);
 const proc=D.pill(g.g,0,48,owner?'sshd · PID 721 · fd 3':'TCP · all local IPv4',{size:'head',tone:paper,colour:ink});
 D.L(w,'M-172 -36H-73',ink,3,'5 5');device(D,w,-224,-42,owner?'TCP client':'Client','192.0.2.40');
 const peer=D.pill(w,-123,59,owner?'Peer port 52000':'No remote test',{size:'head',tone:paper,colour:ink});
 const scan=D.ball(w,7,'teal');
 return b.finish((i,p)=>{
  D.paint(listen,owner?i===0?'steel':gold:i>=1?gold:'steel');D.paint(estab,owner&&i>=1?mint:'steel');D.paint(proc.r,i===2?mint:paper);
  k.vis(scan,owner&&i===1?1:0);scan.move(-164+93*p,-36);
  status.set(owner?['Peer: 192.0.2.40:52000','Connected socket differs from listener','ss -p reports process information'][i]:['Transport: TCP','LISTEN accepts connection attempts','0.0.0.0 binds all local IPv4 · not firewall'][i]);
 });
}
export function networkingScene(part,k){
 if(!descriptions[part.scene])return null;
 const b=base(k,part),s=part.scene;
 if(/networking-(1-|8-1)/.test(s))return linkAddress(b);
 if(s.startsWith('networking-2-'))return lookup(b);
 if(s.startsWith('networking-3-'))return profile(b);
 if(s.startsWith('networking-4-'))return dns(b);
 if(/networking-(5-|8-2)/.test(s))return roundtrip(b);
 if(s.startsWith('networking-6-'))return trace(b);
 if(s.startsWith('networking-7-'))return sockets(b);
 return null;
}
