// Log management learning diagrams; records and files are training fixtures only.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#24394c',paper='#fffaf0',gold='#ffdf94',mint='#a9e6c9',rose='#ffb4a9',muted='#bed0d9';
const beats=[0,4600,9400],duration=15000,phase=t=>t<4600?0:t<9400?1:2;
const notes={
 'logs-1-1':['A service may send stdout and stderr to systemd-journald.','journald enriches captured messages with fields like unit and priority.','journalctl -u nginx reads matching entries from the journal.'],
 'logs-1-2':['An application can write its own text log.','This separate file contains timestamped messages.','tail -n 2 reads the last two lines; it does not modify the file.'],
 'logs-2-1':['The fictional Debian host has syslog for system messages.','auth.log contains login-related messages in this example.','example.log is an independent application log; paths vary by host.'],
 'logs-2-2':['The full text file remains intact.','grep compares text to the search string WARN.','The result preserves the complete matching line.'],
 'logs-3-1':['Journal records may belong to different services.','-u ssh.service filters on unit metadata, not message wording.','Only matching SSH records are displayed; nothing is deleted.'],
 'logs-3-2':['First restrict the unit to ssh.service.','Warning priority includes warnings and more severe records.','Restrict the time window to the last hour as well.'],
 'logs-4-1':['The selector matches facility local0 and warning-or-higher priority.','local0.warning matches the rule. local0.info does not.','local0.err also matches; other facilities do not.'],
 'logs-4-2':['The on-disk selector names a destination file.','rsyslogd -N1 validates syntax only; logger is a separate test.','The actual destination must be read to verify message receipt.'],
 'logs-4-3':['Submit a unique local0.warning marker using logger.','The loaded rule routes a matching facility and severity.','Look for the exact marker in campus.log with tail.'],
 'logs-5-1':['daily controls when rotation is considered eligible.','rotate 2 keeps up to two rotated generations, not two days in every case.','compress makes archived generations gzip files; actual rotation is not requested.'],
 'logs-5-2':['Start with the saved rule and existing log files.','The -d flag previews the decisions without writing files.','The current log and archived generations remain unchanged.'],
 'logs-6-1':['A webhook can trigger work in the publisher.','Read the application log as source evidence.','Preserve the 10:02 warning without guessing its cause.'],
 'logs-6-2':['The active and archived journal files form a separate log store.','journalctl --disk-usage reports their combined usage.','8.0M is the sample total; measure before deciding retention changes.'],
};
function base(k,part){
 const D=draw(k),w=D.world('#e8f0f1','#c1d6db',['#b1c6be','#84a8a2'],155),cap=D.cap();
 D.R(w,-308,-207,616,43,ink,10);D.X(w,0,-180,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>v.replace('|',' · '));
 const chips=labels.map((label,i)=>{const g=D.g(w,(i-1)*207,139),bg=D.R(g.g,-99,-22,198,44,paper,9);const [a,b]=label.split(' · ');D.O(g.g,-82,-3,9,'steel');D.X(g.g,-82,1,String(i+1),'sm',ink);D.X(g.g,8,b?-3:4,a,'head',ink);if(b)D.X(g.g,8,13,b,'sm',ink);k.info(g,label,notes[part.scene][i]);g.g.dataset.explorePhase=String(i);return bg;});
 const status=D.pill(w,0,93,'',{size:'head',tone:ink,colour:paper});
 return {D,w,k,part,status,finish(render){return [duration,t=>{const i=phase(t),p=ramp(t,beats[i]+100,beats[i]+2700);chips.forEach((bg,j)=>D.paint(bg,i===j?gold:paper));render(i,p,t);tell(cap,t,labels.map((s,j)=>[beats[j],s]));k.look=0;},12400]}};
}
function packet(D,w,label,tone='amber') {const g=D.g(w);D.R(g.g,-41,-13,82,26,tone,5);D.X(g.g,0,4,label,'head',ink);return g;}
function arrow(D,w,x1,y,x2,tone=ink,dash=''){return D.L(w,`M${x1} ${y}H${x2}m-8 -7l8 7 -8 7`,tone,3,dash);}
function document(D,w,x,y,title,lines,wid=184){
 const g=D.g(w,x,y);const body=D.R(g.g,-wid/2,-70,wid,141,paper,9);D.R(g.g,-wid/2+5,-65,wid-10,32,ink,6);D.X(g.g,0,-43,title,'head');
 const rows=lines.map((v,i)=>{const bg=D.R(g.g,-wid/2+9,-24+i*27,wid-18,23,'#e5ebe8',4);const text=D.X(g.g,-wid/2+16,-8+i*27,v,'sm',ink,'start');return {bg,text}});return {g,body,rows};
}
function sources(b){
 const {D,w,k,part,status}=b,journal=part.scene==='logs-1-1';
 const app=D.g(w,-218,-32);D.R(app.g,-77,-64,154,118,'navy',11);D.R(app.g,-65,-52,130,67,'dark',6);D.X(app.g,0,-25,journal?'nginx':'publisher','lg');D.X(app.g,0,-4,journal?'stderr':'writer','head',mint);D.L(app.g,'M0 54v8M-35 62h70',ink,5);
 const relay=D.g(w,-35,-34);D.R(relay.g,-60,-42,120,84,'steel',9);D.X(relay.g,0,-12,journal?'journald':'write()','head',ink);D.X(relay.g,0,11,journal?'unit + priority':'append line','sm',ink);
 arrow(D,w,-141,-34,-95);arrow(D,w,25,-34,68);
 const dst=document(D,w,187,-24,journal?'Journal':'example.log',journal?['nginx: config passed','systemd: Started nginx','unit=nginx.service']:['10:00 INFO ready','10:02 WARN queue busy'],224);
 const record=packet(D,w,journal?'stderr':'WARN');
 const query=D.pill(w,0,56,journal?'journalctl -u nginx -n 2':'tail -n 2 example.log',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{record.move(i===0?-141+46*p:i===1?25+43*p:68,-120);k.vis(record,i<2?1:0);dst.rows.forEach(({bg},j)=>D.paint(bg,i===2&&j<2?mint:'#e5ebe8'));D.paint(query.r,i===2?gold:paper);status.set(journal?['Service emits output','Journal metadata is attached','Read matching unit records'][i]:['Application writes its own file','Append a timestamped line','tail reads; source stays intact'][i]);});
}
function directory(b){
 const {D,w,k,status}=b;
 const root=D.g(w,0,-116);D.R(root.g,-91,-24,182,48,'navy',8);D.X(root.g,0,6,'/var/log','xl');
 D.L(w,'M0 -92V-73H-204V-53M0 -73V-53M0 -73H204V-53',ink,3);
 const docs=[['syslog','System messages'],['auth.log','Login messages'],['example.log','App messages']].map(([a,c],i)=>{const g=D.g(w,(i-1)*204,3),p=D.paper(g.g,90,106,'white',4);D.X(g.g,0,-27,a,'head',ink);D.X(g.g,0,72,c,'head',ink);return {g,p}});
 const halo=D.O(w,0,-5,8,mint);return b.finish((i,p)=>{docs.forEach((d,j)=>k.vis(d.g,i===j?1:.55));halo.setAttribute('cx',(i-1)*204+59);halo.setAttribute('cy',-48);status.set(['Discover system logs','Discover authentication logs','Discover application logs · paths vary'][i]);});
}
function filter(b){
 const {D,w,k,part,status}=b,plain=part.scene==='logs-2-2',severity=part.scene==='logs-3-2';
 const data=plain?[['10:00','INFO','publisher ready'],['10:02','WARN','queue busy']]:severity?[['08:15','ssh WARN','Older warning'],['09:00','ssh INFO','Listening'],['09:25','nginx WARN','Web warning'],['09:30','ssh WARN','Auth failure']]:[['09:00','nginx','config passed'],['09:00','ssh','Listening'],['09:01','nginx','Started nginx'],['09:30','ssh','Auth failure']];
 const source=D.g(w,-153,-30);D.R(source.g,-147,-108,294,170,paper,9);D.R(source.g,-137,-98,274,29,ink,5);D.X(source.g,0,-78,plain?'Text file (unchanged)':'Journal (unchanged)','lg');
 const left=data.map(([time,unit,msg],n)=>{const y=-61+29*n,bg=D.R(source.g,-137,y,274,24,'#e4eae8',4);D.X(source.g,-129,y+16,time,'sm',ink,'start');D.X(source.g,-82,y+16,unit,'sm',ink,'start');D.X(source.g,4,y+16,msg,'sm',ink,'start');return bg;});
 const filter=D.g(w,51,-24);D.P(filter.g,'M-48 -48H48L16 9V50H-16V9Z','navy');const f=D.X(filter.g,0,-16,'','head');D.X(filter.g,0,1,'filter','sm');
 arrow(D,w,-6,-24,5);arrow(D,w,99,-24,111);
 const output=D.g(w,208,-31);D.R(output.g,-93,-107,186,169,paper,9);D.R(output.g,-85,-97,170,29,ink,5);D.X(output.g,0,-77,'Read result','head');
 const out=data.map(([time,unit,msg],n)=>{const g=D.g(output.g,0,-51+n*28);D.R(g.g,-85,-12,170,24,mint,4);D.X(g.g,-79,5,time,'sm',ink,'start');D.X(g.g,-34,5,msg,'sm',ink,'start');return g;});
 const token=packet(D,w,'record','teal');
 return b.finish((i,p)=>{
  const passes=data.map((row,j)=>plain?(i===0||j===1):severity?(i===0?row[1].startsWith('ssh'):i===1?row[1]==='ssh WARN':j===3):i===0||row[1]==='ssh');
  left.forEach((r,j)=>D.paint(r,i===0&&!severity?'#e4eae8':passes[j]?mint:'#dce2e2'));
  out.forEach((g,j)=>{const n=passes.slice(0,j).filter(Boolean).length;g.move(0,-51+n*28);k.vis(g,passes[j]&&(!plain&&!severity?i>0:plain?i>0:true)?1:0);});
  f.set(plain?'grep':severity?['-u','-p','--since'][i]:'-u ssh');token.move(-10+122*p,40);k.vis(token,i===1&&p<1?1:0);
  status.set(plain?['All source lines remain','Select literal matching text WARN','10:02 WARN queue busy'][i]:severity?['Unit: ssh.service','Priority: warning or more severe','Last hour: keep the 09:30 warning'][i]:['Mixed services in the journal','Match unit metadata: ssh.service','SSH records only; source intact'][i]);
 });
}
function selector(b){
 const {D,w,k,part,status}=b,read=part.scene==='logs-4-1',validate=part.scene==='logs-4-2';
 const input=D.g(w,-205,-45);D.R(input.g,-98,-95,196,173,paper,9);D.X(input.g,0,-71,read?'Incoming events':'Test event','lg',ink);
 const data=read?['local0.info','local0.warning','local0.err','auth.warning']:['local0.warning','campus test'];
 const records=data.map((s,i)=>{const bg=D.R(input.g,-88,-53+i*28,176,24,'steel',5);D.X(input.g,0,-37+i*28,s,'head',ink);return bg;});
 const rule=D.g(w,1,-35);D.R(rule.g,-78,-68,156,117,'navy',9);D.X(rule.g,0,-42,'rsyslog rule','head');D.X(rule.g,0,-14,'local0.warning','head',mint);D.X(rule.g,0,11,'facility + level','sm');
 arrow(D,w,-107,-34,-78);arrow(D,w,79,-34,105);const dest=document(D,w,201,-25,'campus.log',['10:03 local0.warning','campus test'],200);
 const token=packet(D,w,read?'event':'marker');const stamp=D.pill(w,1,49,validate?'Syntax ≠ delivery':read?'Filter by threshold':'Loaded rule',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{
  records.forEach((bg,n)=>D.paint(bg,read?(n===1||n===2?i>0?mint:'steel':i>0?rose:'steel'):i>=1?mint:'steel'));
  dest.rows.forEach(({bg,text},j)=>{if(read)text.set(j===0?'local0.warning':'local0.err');D.paint(bg,i===2&&!validate?mint:'#e5ebe8');k.vis(text,i===2&&!validate?1:.15);});
  token.move(i===0?-107+29*p:i===1?79+26*p:105,-34);k.vis(token,validate?0:i<2?1:0);
  status.set(read?['Facility local0 · warning threshold','Warning passes; info is below cutoff','Error passes; auth facility rejected'][i]:validate?['Read configured selector and file','rsyslogd -N1 checks syntax only','Delivery requires a separate test'][i]:['logger submits local0.warning marker','Loaded selector matches the event','tail finds exact marker in campus.log'][i]);
 });
}
function rotation(b){
 const {D,w,k,part,status}=b,debug=part.scene==='logs-5-2';
 const docs=[['example.log','Active log'],['example.log.1.gz','Newest archive'],['example.log.2.gz','Older archive']].map(([name,label],i)=>{
  const x=(i-1)*197,g=D.g(w,x,-41),f=D.paper(g.g,108,105,i===0?'white':'steel',4);D.X(g.g,0,69,name,'head',ink);D.X(g.g,0,87,label,'sm',ink);return {g,f};});
 const a=D.L(w,'M-165 -118H0H165',ink,3,'6 5');
 const rule=D.pill(w,0,-136,debug?'logrotate -d · preview only':'daily · rotate 2 · compress',{size:'lg',tone:paper,colour:ink});
 const newFile=packet(D,w,'next log','teal');
 const plan=D.pill(w,0,63,'',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{
  docs.forEach((d,j)=>k.vis(d.g,debug?1:i===0&&j>0?.65:1));D.paint(rule.r,i===1?gold:paper);
  k.vis(a,debug&&i>0?1:0);k.vis(newFile,debug?0:i===2?1:0);newFile.move(-96+196*p,-102);
  plan.set(debug?['Files and saved rule','Would rotate eligible file','No changed files or rotation state'][i]:['Daily eligibility · scheduler matters','Keep at most two archive generations','gzip archives · active log stays separate'][i]);
  status.set(debug?'Debug mode · no mutation':'Retention layout · illustration, not rotation');
 });
}
function timeline(b){
 const {D,w,k,status}=b;
 const source=D.g(w,-225,-48);D.R(source.g,-67,-60,134,112,'navy',9);D.X(source.g,0,-31,'Webhook','lg');D.L(source.g,'M-35 -6H35M-24 13h48',mint,4);D.X(source.g,0,39,'publisher','sm');
 const log=document(D,w,103,-35,'example.log',['10:00 INFO publisher ready','10:02 WARN queue busy'],334);
 arrow(D,w,-155,-44,-65);const marker=packet(D,w,'event');
 D.L(w,'M-258 49H260',ink,3);const nodes=[-210,5,220].map(x=>D.O(w,x,49,8,'steel'));D.X(w,-210,70,'Source','head',ink);D.X(w,5,70,'10:00 INFO','head',ink);D.X(w,220,70,'10:02 WARN','head',ink);
 return b.finish((i,p)=>{marker.move(-155+90*p,-44);k.vis(marker,i===0?1:0);nodes.forEach((r,j)=>D.paint(r,j<=i?'teal':'steel'));log.rows.forEach(({bg},j)=>D.paint(bg,i===j+1?gold:'#e5ebe8'));status.set(['Locate the source of the event','10:00 · publisher ready','10:02 · queue busy; cause unknown'][i]);});
}
function usage(b){
 const {D,w,k,status}=b;
 const store=D.g(w,-153,-30);D.R(store.g,-144,-104,288,166,'navy',11);D.X(store.g,0,-78,'Journal log store','lg');
 for(let n=0;n<3;n++){D.R(store.g,-128,-61+n*33,256,27,'steel',5);D.O(store.g,-115,-47+n*33,5,n===0?mint:'gold');D.X(store.g,-99,-43+n*33,n===0?'Active journal':'Archived journal','head',ink,'start');}
 const gauge=D.g(w,186,-27);D.O(gauge.g,0,0,88,'steel');D.O(gauge.g,0,0,71,paper);const reading=D.X(gauge.g,0,7,'—','big',ink);D.X(gauge.g,0,33,'Combined usage','sm',ink);
 const app=D.pill(w,-153,55,'Separate app logs ≠ journal',{size:'head',tone:paper,colour:ink});arrow(D,w,-5,-27,98);
 return b.finish((i,p)=>{reading.set(i===0?'—':i===1&&p<.7?'…':'8.0M');D.paint(app.r,i===2?gold:paper);status.set(['Active + archived journal files','Measure with journalctl --disk-usage','Review journal retention separately'][i]);});
}
export function logsScene(part,k){if(!notes[part.scene])return null;const b=base(k,part),id=part.scene;if(id.startsWith('logs-1-'))return sources(b);if(id==='logs-2-1')return directory(b);if(id==='logs-2-2'||id.startsWith('logs-3-'))return filter(b);if(id.startsWith('logs-4-'))return selector(b);if(id.startsWith('logs-5-'))return rotation(b);if(id==='logs-6-1')return timeline(b);return usage(b);}
