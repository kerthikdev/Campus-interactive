// Defensive Security Management training scenes. All actions and evidence shown
// are fictional illustrations. Drawing a scene never changes host security policy.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';

const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',gold='#ffdf94',blue='#9ccaff',rose='#ffb4a9',muted='#aab9c2';
const teal='#398d81',roseInk='#a9423a',pale='#dce4e5',amber='#ac7637';
const START=[0,4600,9400],DURATION=15000;
const phase=t=>t<START[1]?0:t<START[2]?1:2;
const within=(t,i)=>ramp(t,START[i]+160,START[i]+1450);
function label(D,g,x,y,text,size='head',color=ink,anchor='middle'){return D.X(g.g??g,x,y,text,size,color,anchor);}
function board(part,k,captions){
 const D=draw(k),w=D.world('#e8e8f5','#c8cae4',['#b6b9d3','#9196b4'],160);
 D.R(w,-308,-208,616,50,ink,12);D.X(w,0,-176,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>String(v).split('|').join(' → '));
 const chips=labels.map((name,i)=>{
  const g=D.g(w,(i-1)*205,143),bg=D.R(g.g,-99,-17,198,34,paper,8);
  label(D,g,-82,5,String(i+1));
  const short=name.length>23?name.slice(0,21)+'…':name;
  label(D,g,8,5,short,short.length>16?'sm':'head');
  k.info(g,name,captions[i]+'. '+part.key);g.g.dataset.explorePhase=String(i);
  return bg;
 });
 const cap=D.cap();
 return {D,w,k,finish(fn){return [DURATION,t=>{
  const i=phase(t);chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));
  fn(i,t);tell(cap,t,captions.map((s,n)=>[START[n],s]));k.look=0;
 },DURATION*.82];}};
}
function panel(D,w,x,y,width,height,title){
 const g=D.g(w,x,y),bg=D.R(g.g,-width/2,-height/2,width,height,paper,10);
 D.R(g.g,-width/2+6,-height/2+6,width-12,26,ink,6);
 label(D,g,0,-height/2+24,title,'head',paper);
 return {g,bg};
}
function note(D,w,x,y,text,tone=paper){return D.pill(w,x,y,text,{size:'head',tone,colour:ink});}
function arrow(D,g,x1,y1,x2,y2,color=ink,width=3,dash=''){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,x=x2-9*ux,y=y2-9*uy;
 return D.L(g.g??g,'M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x+5*uy)+' '+(y-5*ux)+'L'+x2+' '+y2+'L'+(x-5*uy)+' '+(y+5*ux),color,width,dash);
}
function check(D,g,x,y,color=teal){return D.L(g.g??g,'M'+(x-8)+' '+y+'l5 5 10 -11',color,4);}
function cross(D,g,x,y,color=roseInk){return D.L(g.g??g,'M'+(x-7)+' '+(y-7)+'l14 14m0 -14l-14 14',color,4);}
function shield(D,g,x,y,color='teal'){
 const group=D.g(g.g??g,x,y),body=D.P(group.g,'M0 -36L30 -24V3Q24 22 0 35Q-24 22-30 3V-24Z',color);
 const tick=check(D,group,0,0,ink);return {group,body,tick};
}
function file(D,g,x,y,title,width=136,height=88){
 const p=D.paper(g.g??g,width,height,'white',2);p.move(x,y);
 label(D,p,0,height/2-10,title,title.length>17?'sm':'head');return p;
}
function packet(D,g,x,y,color='blue'){
 const p=D.g(g.g??g,x,y);
 D.R(p.g,-20,-11,40,22,color,4);D.L(p.g,'M-12 0H12M-7 -5l-5 5 5 5',ink,2);
 return p;
}
function packageBox(D,g,x,y){
 const p=D.g(g.g??g,x,y);
 D.P(p.g,'M-30 -17L0 -31L30 -17V17L0 31L-30 17Z','amber');
 D.L(p.g,'M-30 -17L0 -3L30 -17M0 -3V31M-15 -24L15 -10V1',ink,3);
 return p;
}

// Patch inventory is a review of metadata, not an installation.
function patches(part,k){
 const b=board(part,k,['Review available package metadata','openssl candidate is listed','Review and schedule; no installation']);
 const {D,w}=b;
 const repo=panel(D,w,-211,-23,178,174,'Repository metadata');
 const boxes=[-44,0,44].map((x,n)=>{const p=packageBox(D,repo.g,x,-5);p.move(x,-5,.68);return p;});
 label(D,repo.g,0,56,'Security candidates','sm');
 const inventory=panel(D,w,10,-23,240,174,'Package review');
 D.R(inventory.g.g,-101,-29,202,56,pale,6);
 label(D,inventory.g,0,-9,'openssl','lg');label(D,inventory.g,0,12,'3.0.16 · candidate','head');
 const mark=note(D,w,10,53,'Pending');
 const approval=panel(D,w,226,-23,154,174,'Decision');
 const doc=file(D,approval.g,0,-9,'Review',104,66);
 const flag=note(D,w,226,53,'Not installed');
 const tok=D.ball(w,7,'teal'),a=arrow(D,w,-121,-24,-111,-24,muted),c=arrow(D,w,132,-24,146,-24,muted);
 const msg=note(D,w,0,103,'Listing updates changes no installed package');
 return b.finish((i,t)=>{
  D.paint(repo.bg,i===0?gold:paper);D.paint(inventory.bg,i===1?gold:paper);D.paint(approval.bg,i===2?mint:paper);
  mark.set(i===0?'Awaiting review':'Upgradable');
  D.paint(flag.r,i===2?mint:paper);
  tok.move(i===1?-121+10*within(t,1):132+14*within(t,2),-24);k.vis(tok,i?1-within(t,i):0);
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  msg.set(i===0?'Inspect configured package sources':i===1?'Metadata indicates one pending update':'An approved maintenance plan comes next');
 });
}

// Exact command policy: permitted status is not general administrative access.
function privilege(part,k){
 const b=board(part,k,['Alex requests one administrative operation','sudo checks the exact policy grant','Status allowed; restart is outside the grant']);
 const {D,w}=b;
 const person=panel(D,w,-210,-25,174,171,'Operator alex');
 const human=D.human(person.g.g,'blue');human.move(0,41,.95);
 label(D,person.g,0,57,'One request','sm');
 const gate=panel(D,w,-8,-25,205,171,'sudoers policy');
 const sh=shield(D,gate.g,0,-12,'teal');
 label(D,gate.g,0,41,'Exact command','head');
 const results=panel(D,w,212,-25,174,171,'Scope');
 const y=[-27,23],rows=['Status nginx','Restart nginx'].map((name,j)=>{
  const r=D.R(results.g.g,-73,y[j]-11,146,42,pale,5);
  label(D,results.g,-3,y[j]+8,name,'sm');
  const state=label(D,results.g,0,y[j]+23,'','sm');
  return {r,state};
 });
 const a=arrow(D,w,-121,-25,-112,-25),c=arrow(D,w,97,-25,123,-25),dot=D.ball(w,8,'teal');
 const info=note(D,w,0,100,'Grant: systemctl status nginx, not all commands');
 return b.finish((i,t)=>{
  D.paint(person.bg,i===0?gold:paper);D.paint(gate.bg,i===1?gold:paper);
  D.paint(sh.body,i>0?'teal':'steel');rows.forEach(({r,state},n)=>{
   D.paint(r,i===2?(n===0?mint:rose):pale);
   state.set(i===2?(n===0?'Listed permit':'Not granted'):'');
  });
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  dot.move(i<2?-121+9*within(t,1):97+26*within(t,2),-25);k.vis(dot,i>0?1-within(t,i):0);
  info.set(i===0?'Ask only for the needed task':i===1?'Policy matches command and run-as identity':'A status grant does not include restart');
 });
}
function auditRights(part,k){
 const b=board(part,k,['Fictional auditor has a separate grant','sudo -l lists exact allowed commands','Status and -c only; edit is not granted']);
 const {D,w}=b;
 const auditor=panel(D,w,-217,-26,154,177,'Auditor');
 const person=D.human(auditor.g.g,'violet');person.move(-14,41,.82);
 const badge=shield(D,auditor.g,45,-18,'teal');badge.group.move(45,-18,.45);
 label(D,auditor.g,0,66,'Separate role','sm');
 const term=D.term(w,-123,-113,421,5,'Policy listing');
 const exact=note(D,w,87,55,'Inspect command arguments');
 const note1=note(D,w,0,102,'Illustrative authorization; no host policy changed');
 return b.finish((i,t)=>{
  term.set(0,i>0?'$ sudo -l':'$');
  term.set(1,i>0?'auditor · run as root':'');
  term.set(2,i>0?'/usr/bin/systemctl status nginx':'',mint);
  term.set(3,i===2?'/usr/sbin/visudo -c':'',mint);
  term.set(4,'');
  D.paint(auditor.bg,i===0?gold:paper);exact.set(i===0?'Identity first':i===1?'Exact allowed operation':'Two exact grants, not ALL');
  D.paint(exact.r,i===2?mint:paper);
  note1.set(i===0?'Auditor role is not the operator role':i===1?'status nginx cannot imply restart':'visudo -c checks; it does not edit');
 });
}
function validatePolicy(part,k){
 const b=board(part,k,['Read the sudoers policy files','visudo -c validates syntax without editing','Both parse successfully; scope still needs review']);
 const {D,w}=b;
 const left=panel(D,w,-214,-25,175,176,'Policy files');
 const f1=file(D,left.g,-40,-10,'sudoers',70,72),f2=file(D,left.g,40,-10,'campus',70,72);
 label(D,left.g,0,49,'Read-only check','sm');
 const parser=panel(D,w,1,-25,217,176,'Syntax validator');
 D.R(parser.g.g,-91,-17,182,41,'dark',5);label(D,parser.g,0,9,'visudo -c','lg',mint);
 const scanner=D.R(parser.g.g,-91,30,5,5,blue,2);
 const result=panel(D,w,215,-25,175,176,'Parse report');
 const rows=['sudoers','campus'].map((name,n)=>{
  const yy=-29+n*49,r=D.R(result.g.g,-73,yy-10,146,41,pale,5);
  label(D,result.g,-26,yy+5,name,'head');
  const tick=check(D,result.g,53,yy+9);
  const ok=label(D,result.g,0,yy+22,'','sm');return {r,tick,ok};
 });
 const a=arrow(D,w,-125,-25,-110,-25,muted),c=arrow(D,w,111,-25,126,-25,muted),dot=D.ball(w,7,'teal');
 const info=note(D,w,0,102,'Syntax valid does not establish least privilege');
 return b.finish((i,t)=>{
  D.paint(left.bg,i===0?gold:paper);D.paint(parser.bg,i===1?gold:paper);D.paint(result.bg,i===2?mint:paper);
  scanner.setAttribute('x',(-90+176*within(t,1)).toFixed(1));k.vis(scanner,i===1?1:0);
  rows.forEach(({r,tick,ok})=>{D.paint(r,i===2?mint:pale);k.vis(tick,i===2?1:0);ok.set(i===2?'Parsed OK':'');});
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  dot.move(i<2?-125+15*within(t,1):111+15*within(t,2),-25);k.vis(dot,i?1-within(t,i):0);
  info.set(i===0?'Inspect files without changing them':i===1?'Check structure and syntax':'Parsed OK is not policy intent');
 });
}
// SELinux mode illustration: a policy-denied request is blocked in enforcing.
function mode(part,k){
 const b=board(part,k,['Process requests a protected operation','SELinux evaluates policy in enforcing mode','A denied request is blocked and logged']);
 const {D,w}=b;
 const p=panel(D,w,-212,-26,168,176,'Process');
 const machine=D.term(p.g.g,-64,-36,128,2,'');
 machine.set(0,'read file');machine.set(1,'request');
 const gate=panel(D,w,0,-26,220,176,'SELinux control');
 const sh=shield(D,gate.g,0,-7,'teal');const status=note(D,w,0,37,'Mode: Enforcing');
 const filePanel=panel(D,w,212,-26,168,176,'Protected file');
 const doc=file(D,filePanel.g,0,-7,'File',93,94);
 const deny=D.g(filePanel.g.g,0,42);D.O(deny.g,0,0,15,rose);cross(D,deny,0,0);
 const a=arrow(D,w,-126,-26,-112,-26,teal),c=arrow(D,w,112,-26,126,-26,muted);
 const dot=D.ball(w,8,'teal');
 const info=note(D,w,0,102,'Current sample: Enforcing; no mode change');
 return b.finish((i,t)=>{
  D.paint(p.bg,i===0?gold:paper);D.paint(gate.bg,i>0?mint:paper);D.paint(sh.body,'teal');
  k.vis(deny,i===2?within(t,2):0);
  D.paint(status.r,i>0?mint:paper);c.style.stroke=i===2?roseInk:muted;
  dot.move(-126+14*within(t,1),-26);k.vis(dot,i===1?1-within(t,1):0);
  info.set(i===0?'Example request enters the policy boundary':i===1?'getenforce reports Enforcing':'If policy denies it, enforcement blocks it');
 });
}
function context(part,k){
 const b=board(part,k,['Web process has a security domain','Type policy evaluates the object label','index.html carries unexpected default_t']);
 const {D,w}=b;
 const daemon=panel(D,w,-206,-21,184,182,'Web process');
 const g=D.g(daemon.g.g,0,-12);D.R(g.g,-43,-25,86,50,'steel',7);D.O(g.g,-28,0,5,mint);D.L(g.g,'M-11 -5h33M-11 7h33',ink,3);
 const dom=note(D,w,-206,45,'httpd_t');
 const policy=panel(D,w,0,-21,202,182,'Type comparison');
 const expected=label(D,policy.g,0,-10,'Expected web type','head');
 const actual=label(D,policy.g,0,16,'httpd_sys_content_t','sm');
 label(D,policy.g,0,42,'Typical example','sm');
 const filePanel=panel(D,w,206,-21,184,182,'File context');
 const doc=file(D,filePanel.g,0,-11,'index.html',111,72);
 const typ=note(D,w,206,45,'default_t');
 const a=arrow(D,w,-111,-21,-104,-21,muted),c=arrow(D,w,102,-21,113,-21,muted);
 const status=note(D,w,0,100,'Verify the intended context against policy');
 const dot=D.ball(w,7,'teal');
 return b.finish((i,t)=>{
  D.paint(daemon.bg,i===0?gold:paper);D.paint(policy.bg,i===1?gold:paper);D.paint(filePanel.bg,i===2?rose:paper);
  D.paint(dom.r,i===0?mint:paper);D.paint(typ.r,i===2?rose:paper);
  k.vis(expected,i>0?1:0);k.vis(actual,i>0?1:0);
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?amber:muted;
  dot.move(i===1?-111+7*within(t,1):102+11*within(t,2),-21);k.vis(dot,i?1-within(t,i):0);
  status.set(i===0?'Illustrative domain: httpd_t':i===1?'Expected type depends on intended policy':'ls -Z shows default_t; inspect the mismatch');
 });
}
function avc(part,k){
 const b=board(part,k,['A read attempt is denied','Audit captures requested operation and process','AVC shows denied read and target type']);
 const {D,w}=b;
 const event=panel(D,w,-209,-30,176,156,'Denied read');
 const proc=packet(D,event.g,0,-20,'blue');label(D,event.g,0,12,'httpd','lg');
 const gate=shield(D,event.g,0,44,'teal');gate.group.move(0,44,.65);
 const report=D.term(w,-113,-111,410,4,'AVC record');
 const a=arrow(D,w,-120,-32,-113,-32,teal),dot=D.ball(w,7,'teal');
 const info=note(D,w,0,103,'Evidence before changes; keep enforcement enabled');
 return b.finish((i,t)=>{
  D.paint(event.bg,i===0?rose:paper);
  report.set(0,i>0?'type=AVC avc: denied { read }':'');
  report.set(1,i>0?'comm="httpd"':'',mint);
  report.set(2,i===2?'tcontext=system_u:object_r:default_t:s0':'',mint);
  report.set(3,'');
  dot.move(-120+7*within(t,1),-32);k.vis(dot,i===1?1-within(t,1):0);
  info.set(i===0?'Observed denial, not a guessed cause':i===1?'Operation: read · process: httpd':'Target type default_t; review intended context');
 });
}
// AppArmor profile is path/operation scoped. The details are illustrative.
function profiles(part,k){
 const b=board(part,k,['nginx has a loaded AppArmor profile','aa-status reports enforce mode','The profile restricts paths and operations']);
 const {D,w}=b;
 const app=panel(D,w,-204,-29,190,174,'nginx process');
 const sr=D.g(app.g.g,0,-12);D.R(sr.g,-49,-27,98,55,'steel',8);D.O(sr.g,-30,-8,5,mint);D.L(sr.g,'M-14 -8h35M-14 7h35',ink,3);
 label(D,app.g,0,42,'/usr/sbin/nginx','head');
 const policy=panel(D,w,0,-29,202,174,'Loaded profile');
 const sh=shield(D,policy.g,0,-11,'teal');
 const status=note(D,w,0,37,'Enforce');
 const paths=panel(D,w,210,-29,180,174,'Path scope');
 const entries=['Intended path','Outside policy'].map((name,i)=>{
  const y=-30+i*50,r=D.R(paths.g.g,-74,y-5,148,38,pale,5);label(D,paths.g,0,y+10,name,'sm');
  const txt=label(D,paths.g,0,y+26,'','sm');return {r,txt};
 });
 const a=arrow(D,w,-108,-30,-103,-30,muted),c=arrow(D,w,102,-30,119,-30,muted),dot=D.ball(w,7,'teal');
 const info=note(D,w,0,100,'Loaded, enforcing profile · sample');
 return b.finish((i,t)=>{
  D.paint(app.bg,i===0?gold:paper);D.paint(policy.bg,i===1?gold:paper);D.paint(paths.bg,i===2?mint:paper);
  D.paint(status.r,i>0?mint:paper);
  entries.forEach(({r,txt},n)=>{D.paint(r,i===2?(n===0?mint:rose):pale);txt.set(i===2?(n===0?'Policy allows':'Denied if disallowed'):'');});
  a.style.stroke=i>0?teal:muted;c.style.stroke=i===2?teal:muted;
  dot.move(i===1?-108+5*within(t,1):102+17*within(t,2),-30);k.vis(dot,i>0?1-within(t,i):0);
  info.set(i===0?'One program profile loaded':i===1?'Enforce means policy is applied':'Illustrative path and operation boundary');
 });
}
function profileDenial(part,k){
 const b=board(part,k,['nginx requests a private path','The profile denies the open operation','Kernel journal records profile, path and denial']);
 const {D,w}=b;
 const app=panel(D,w,-209,-29,180,168,'Program nginx');
 const proc=packet(D,app.g,0,-13,'blue');label(D,app.g,0,20,'open','head');
 label(D,app.g,0,44,'Read attempt','sm');
 const gate=panel(D,w,-3,-29,199,168,'Path policy');
 const sh=shield(D,gate.g,0,-8,'teal');
 const barrier=D.L(gate.g.g,'M-49 19H49',roseInk,5);
 const out=panel(D,w,207,-29,186,168,'Private file');
 const f=file(D,out.g,0,-7,'private.txt',112,81);
 label(D,out.g,0,50,'/srv/private.txt','sm');
 const a=arrow(D,w,-117,-29,-105,-29,teal),dot=D.ball(w,7,'teal');
 const note1=note(D,w,0,91,'Kernel log: apparmor="DENIED"');
 return b.finish((i,t)=>{
  D.paint(app.bg,i===0?gold:paper);D.paint(gate.bg,i===1?gold:paper);D.paint(out.bg,i===2?rose:paper);
  k.vis(barrier,i>0?1:0);dot.move(-117+12*within(t,1),-29);k.vis(dot,i===1?1-within(t,1):0);
  D.paint(note1.r,i===2?mint:paper);note1.set(i===0?'A path access must be authorized':i===1?'Enforcing profile blocks this attempt':'DENIED · open · /srv/private.txt');
 });
}
// Authentication logs are observations, not adjudications of intent.
function authLog(part,k){
 const b=board(part,k,['An SSH authentication attempt is recorded','Select ssh.service warnings in the journal','One failure warrants context, not an accusation']);
 const {D,w}=b;
 const sources=panel(D,w,-194,-25,214,178,'Illustrated journal');
 const rows=[['sshd','Warning'],['system','Info'],['web app','Info']].map(([name,kind],i)=>{
  const y=-44+i*43,g=D.g(sources.g.g,0,y),r=D.R(g.g,-88,-3,176,34,pale,5);
  label(D,g,-46,18,name,'head');label(D,g,45,18,kind,'sm');
  return {r};
 });
 const filter=panel(D,w,50,-57,246,104,'Select evidence');
 label(D,filter.g,0,-6,'-u ssh.service','head');label(D,filter.g,0,22,'-p warning','head');
 const match=panel(D,w,50,52,246,84,'Selected event');
 const result=label(D,match.g,0,19,'Authentication failure','head');
 const path=arrow(D,w,-85,-43,-75,-43,teal),token=D.ball(w,7,'teal');
 const msg=note(D,w,0,112,'Single event ≠ proof of hostile intent');
 return b.finish((i,t)=>{
  rows.forEach(({r},n)=>D.paint(r,i>0?(n===0?gold:pale):paper));
  D.paint(filter.bg,i===1?gold:paper);D.paint(match.bg,i===2?mint:paper);k.vis(result,i===2?1:0);
  token.move(-85+10*within(t,1),-43);k.vis(token,i===1?1-within(t,1):0);
  msg.set(i===0?'Evidence arrives from several sources':i===1?'Filter by unit and severity':'Review approved context and repeated events');
 });
}
function jail(part,k){
 const b=board(part,k,['Inspect configured sshd jail status','Currently failed: 3 matching events','Currently banned: 1 documentation address']);
 const {D,w}=b;
 const jail=panel(D,w,-198,-26,192,177,'Jail sshd');
 const sh=shield(D,jail.g,0,-7,'teal');label(D,jail.g,0,50,'Configured filter','head');
 const events=panel(D,w,6,-26,200,177,'Current failures');
 const dots=[-51,0,51].map(x=>{const g=D.g(events.g.g,x,-12);D.O(g.g,0,0,19,pale);cross(D,g,0,0);return g;});
 const cnt=label(D,events.g,0,46,'3 matching','lg');
 const banned=panel(D,w,212,-26,181,177,'Current bans');
 const lock=D.g(banned.g.g,0,-13);D.R(lock.g,-21,-8,42,32,gold,5);D.L(lock.g,'M-12 -8v-10q12 -17 24 0v10',ink,4);D.O(lock.g,0,5,4,'dark');
 const address=label(D,banned.g,0,26,'192.0.2.40','head');
 label(D,banned.g,0,51,'1 address','sm');
 const info=note(D,w,0,102,'Snapshot counters; not the configured ban threshold');
 return b.finish((i,t)=>{
  D.paint(jail.bg,i===0?gold:paper);D.paint(events.bg,i===1?gold:paper);D.paint(banned.bg,i===2?gold:paper);
  dots.forEach((g,n)=>k.vis(g,i>0?ramp(t,START[1]+n*250,START[1]+n*250+550):0));k.vis(cnt,i>0?1:0);
  k.vis(lock,i===2?1:0);k.vis(address,i===2?1:0);
  info.set(i===0?'Inspect jail: sshd':i===1?'Three currently failed, according to status':'One currently banned; preserve legitimate access');
 });
}
function privilegeEvidence(part,k){
 const b=board(part,k,['Operator alex has an intended narrow task','sudo -l shows the recorded grant','Compare intent and actual listed scope']);
 const {D,w}=b;
 const intended=panel(D,w,-162,-31,281,174,'Approved work');
 const desired=D.R(intended.g.g,-121,-21,242,40,mint,5);
 label(D,intended.g,0,3,'Read nginx status','head');
 label(D,intended.g,0,47,'Not unrestricted root','sm');
 const actual=panel(D,w,160,-31,281,174,'Listed permission');
 const row=D.R(actual.g.g,-121,-21,242,40,pale,5);
 const command=label(D,actual.g,0,-3,'systemctl status nginx','head');
 const runas=label(D,actual.g,0,12,'run as root','sm');
 const ok=check(D,actual.g,99,4);
 label(D,actual.g,0,47,'Arguments are part of scope','sm');
 const a=arrow(D,w,-20,-31,18,-31,teal),token=D.ball(w,8,'teal');
 const info=note(D,w,0,100,'Compare the listed grant with the approved operation');
 return b.finish((i,t)=>{
  D.paint(intended.bg,i===0?gold:paper);D.paint(actual.bg,i===1?gold:i===2?mint:paper);
  D.paint(row,i===2?mint:pale);k.vis(command,i>0?1:0);k.vis(runas,i>0?1:0);k.vis(ok,i===2?within(t,2):0);
  token.move(-20+38*within(t,2),-31);k.vis(token,i===2?1-within(t,2):0);
  info.set(i===0?'Identify what was actually approved':i===1?'Inspect sudo -l under this identity':'Check scope without weakening controls');
 });
}
function auditEvidence(part,k){
 const b=board(part,k,['Warning evidence may come from active controls','Filter the journal at warning priority','Record source, time and observed event']);
 const {D,w}=b;
 const stream=panel(D,w,-209,-27,174,176,'Event stream');
 const lines=[['Info',blue],['Warning',gold],['Info',blue]].map(([name,color],i)=>{
  const y=-32+i*37,g=D.g(stream.g.g,0,y),r=D.R(g.g,-71,-3,142,31,color,6);
  label(D,g,0,16,name,'head');return {g,r};
 });
 const filter=panel(D,w,-13,-27,180,176,'Severity filter');
 D.P(filter.g.g,'M-62 -27H62L22 10V37H-22V10Z','steel');label(D,filter.g,0,-6,'warning+','head');
 const report=panel(D,w,190,-27,212,176,'Recorded evidence');
 const observed=['sshd[731]','09:30 UTC','Authentication failure'].map((v,i)=>{
  const y=-32+i*39,r=D.R(report.g.g,-92,y-2,184,30,pale,5);
  const t=label(D,report.g,0,y+17,v,'sm');return {r,t};
 });
 const a=arrow(D,w,-120,-27,-105,-27,muted),c=arrow(D,w,80,-27,82,-27,muted);
 const dot=D.ball(w,8,'amber');
 const info=note(D,w,0,102,'Historical event; not proof of current policy mode');
 return b.finish((i,t)=>{
  D.paint(stream.bg,i===0?gold:paper);D.paint(filter.bg,i===1?gold:paper);D.paint(report.bg,i===2?mint:paper);
  lines.forEach(({r},n)=>D.paint(r,i>0?(n===1?gold:pale):(n===1?gold:blue)));
  observed.forEach(({r,t})=>{D.paint(r,i===2?mint:pale);k.vis(t,i===2?1:0);});
  a.style.stroke=i>0?amber:muted;c.style.stroke=i===2?amber:muted;
  dot.move(i===1?-120+15*within(t,1):80+2*within(t,2),-27);k.vis(dot,i?1-within(t,i):0);
  info.set(i===0?'Control evidence enters audit logs':i===1?'journalctl -p warning selects severity':'Save observation; do not infer current mode');
 });
}
const scenes={
 'security-1-1':patches,'security-1-2':privilege,
 'security-2-1':auditRights,'security-2-2':validatePolicy,
 'security-3-1':mode,'security-3-2':context,'security-3-3':avc,
 'security-4-1':profiles,'security-4-2':profileDenial,
 'security-5-1':authLog,'security-5-2':jail,
 'security-6-1':privilegeEvidence,'security-6-2':auditEvidence,
};
export function securityScene(part,k){
 const render=scenes[part?.scene];
 return render?render(part,k):null;
}
