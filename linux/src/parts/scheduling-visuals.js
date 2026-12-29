// Symbolic scheduler animation: no host commands, timers, or job execution.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';
const ink='#263b4c', paper='#fffaf0', gold='#ffe0a0', mint='#a6e4ca', muted='#d4e0e7';
const beats=[0,4600,9400], duration=15000;
const info={
 '1-1':['The daemon wakes and checks the current time.','Cron compares the time against each saved schedule.','A matching job is dispatched; success is a separate check.'],
 '1-2':['Choose the scheduler based on when work is needed.','Cron keeps its recurring entry after each match.','at removes its one-time pending entry when delivered.'],
 '2-1':['The table belongs to the current account, alex.','crontab -l reads the saved table rather than editing it.','A missing table is normal for an account with no jobs.'],
 '2-2':['This disposable account has no saved entries.','crontab - replaces the entire table from standard input.','crontab -l reads the new daily 23:00 entry.'],
 '3-1':['The minute field */15 matches 0, 15, 30 and 45.','The hour field * allows every hour.','The weekday field limits these matches to Monday–Friday.'],
 '3-2':['Cron records a matching command dispatch.','The script runs with output and error redirection.','The separate log reports ready; a dispatch alone does not.'],
 '4-1':['Submit the script with a future time using at.','The scheduler stores one pending record with job ID 1.','atq verifies the date and pending job ID.'],
 '4-2':['Inspect the pending queue and select job 1.','atrm 1 removes the pending record, not a running process.','atq shows the now-empty queue.'],
 '5-1':['The timer unit configures the trigger.','OnCalendar specifies a daily 23:00 calendar match.','The same-named service contains the command and User=alex.'],
 '5-2':['The timer lists its upcoming activation.','Persistent calendar timers can catch up after downtime.','The past service journal records the observed dry-run outcome.'],
 '6-1':['The minute is zero.','The hour is 23 in the scheduler timezone.','A daily entry uses a predictable absolute script path.'],
 '6-2':['Cron dispatch is evidence of starting a command.','Check the job result separately from scheduler evidence.','A tested restoration is stronger backup verification.'],
};
function base(part,k,key){
 const D=draw(k),w=D.world('#eaf5f2','#c2ded8',['#a8c6bf','#76a39a'],155),cap=D.cap();
 D.R(w,-310,-208,620,43,ink,11);D.X(w,0,-180,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>v.replace('|',' · '));
 const stops=labels.map((label,i)=>{
  const g=D.g(w,(i-1)*207,139),bg=D.R(g.g,-99,-22,198,44,paper,9),[a,b]=label.split(' · ');
  D.O(g.g,-82,-3,9,'steel');D.X(g.g,-82,1,String(i+1),'sm',ink);
  D.X(g.g,10,b?-3:4,a,'head',ink);if(b)D.X(g.g,10,13,b,'sm',ink);
  k.info(g,label,info[key][i]);g.g.dataset.explorePhase=String(i);return bg;
 });
 const status=D.pill(w,0,91,'',{size:'head',tone:ink,colour:paper});
 return {D,w,k,status,finish(f){return [duration,t=>{
  const i=t<4600?0:t<9400?1:2,p=ramp(t,beats[i]+120,beats[i]+2900);
  stops.forEach((s,j)=>D.paint(s,j===i?gold:paper));f(i,p,t);
  tell(cap,t,labels.map((v,j)=>[beats[j],v]));k.look=0;
 },12400]}};
}
function arrow(D,w,x1,y1,x2,y2,tone=ink){
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),u=dx/l,v=dy/l;
 return D.L(w,`M${x1} ${y1}L${x2} ${y2}m${-9*u+5*v} ${-9*v-5*u}L${x2} ${y2}l${-9*u-5*v} ${-9*v+5*u}`,tone,3);
}
function clock(D,w,x,y,r=64){
 const g=D.g(w,x,y);D.O(g.g,0,0,r+5,'steel');D.O(g.g,0,0,r,paper);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;D.L(g.g,`M${Math.sin(a)*(r-9)} ${-Math.cos(a)*(r-9)}L${Math.sin(a)*(r-3)} ${-Math.cos(a)*(r-3)}`,ink,3);}
 const hour=D.g(g.g),minute=D.g(g.g);D.L(hour.g,'M0 0V-26',ink,5);D.L(minute.g,`M0 0V${-r+16}`,'#2d9b8a',4);D.O(g.g,0,0,5,'amber');
 const read=D.pill(w,x,y+r+19,'',{size:'head',tone:paper,colour:ink});
 return {set(h,m,text){hour.move(0,0,1,(h%12)*30+m*.5);minute.move(0,0,1,m*6);read.set(text??`${String(h).padStart(2,'0')}:${String(Math.floor(m)).padStart(2,'0')}`);}};
}
function doc(D,w,x,y,title,lines,width=200){
 const g=D.g(w,x,y);D.R(g.g,-width/2,-58,width,116,'steel',6);D.R(g.g,-width/2+7,-51,width-14,102,paper,5);
 D.X(g.g,0,-29,title,'lg',ink);const fields=lines.map((s,j)=>D.X(g.g,0,-5+j*20,s,'head',ink));
 return {g,fields};
}
function machine(D,w,x,y,title,sub=''){
 const g=D.g(w,x,y);D.R(g.g,-67,-43,134,86,'navy',8);
 for(let j=0;j<3;j++){D.R(g.g,-54,-32+j*20,108,15,'dark',3);D.O(g.g,-43,-25+j*20,4,'teal');}
 D.X(g.g,0,61,title,'lg',ink);D.X(g.g,0,77,sub,'sm',ink);return g;
}
function token(D,w,name){
 const g=D.g(w);D.R(g.g,-38,-13,76,26,'amber',5);const t=D.X(g.g,0,5,name,'head',ink);return {g,t,move:(x,y)=>g.move(x,y)};
}
function recurring(b){
 const {D,w,k,status}=b,c=clock(D,w,-226,-51,61),daemon=machine(D,w,0,-47,'cron','active'),job=doc(D,w,224,-47,'Backup job',['scheduled','command'],151);
 arrow(D,w,-155,-51,-75,-51);arrow(D,w,75,-51,144,-51);
 const pulse=token(D,w,'tick'),task=token(D,w,'job');
 return b.finish((i,p)=>{c.set(i===0?22:23,i===0?59:0);k.vis(pulse.g,i===0?1:0);pulse.move(-156+78*p,-94);k.vis(task.g,i===2?1:0);task.move(76+68*p,-94);job.fields[0].set(i===2?'dispatched':'waiting');status.set(['Clock checks 22:59','23:00 matches daily entry','Dispatch is not proof of success'][i]);});
}
function choose(b){
 const {D,w,k,status}=b,c=clock(D,w,-236,-45,56);
 const a=doc(D,w,42,-89,'cron',['daily 23:00','entry retained'],212),q=doc(D,w,42,35,'at',['job 1','pending once'],212);
 const tick=token(D,w,'job');arrow(D,w,-175,-45,-66,-89);arrow(D,w,-175,-45,-66,35);
 const loop=D.L(w,'M148 -104h55v40h-55','#21806d',4);
 const drop=arrow(D,w,148,35,268,35);D.X(w,241,-76,'repeat','head',ink);D.X(w,245,62,'once','head',ink);
 return b.finish((i,p)=>{c.set(23,0);k.vis(tick.g,i>0?1:0);tick.move(i===1?155+48*p:153+110*p,i===1?-110:13);k.vis(loop,i===1?1:.35);k.vis(drop,i===2?1:.35);q.fields[1].set(i===2?'delivered once':'pending once');status.set(['Select a scheduler','Recurring entry remains','Pending at entry consumed'][i]);});
}
function table(b,install){
 const {D,w,k,status}=b;
 const owner=D.g(w,-232,-58);D.O(owner.g,0,-29,24,'skin');D.R(owner.g,-38,0,76,54,'teal',15);D.X(owner.g,0,76,'alex','lg',ink);
 const board=D.g(w,52,-45);D.R(board.g,-172,-78,344,156,'steel',8);D.R(board.g,-160,-64,320,128,paper,6);D.X(board.g,0,-41,'Saved user crontab','lg',ink);
 const row=D.R(board.g,-151,-23,302,46,'steel',5),a=D.X(board.g,0,-4,'','head',ink),z=D.X(board.g,0,15,'','head',ink);
 const pin=D.pill(w,248,35,'',{size:'head',tone:paper,colour:ink});const cursor=token(D,w,install?'entry':'read');
 arrow(D,w,-186,-45,-126,-45);
 return b.finish((i,p)=>{k.vis(cursor.g,i===1?1:0);cursor.move(-186+62*p,-82);a.set(install&&i>=1?'0 23 * * *':'No entries');z.set(install&&i>=1?'/home/alex/backup.sh':'No crontab for alex');D.paint(row,install&&i>=1?mint:muted);pin.set(i===2?(install?'Listed':'Missing'):'alex');status.set(install?['Disposable table is empty','crontab - replaces the table','crontab -l confirms the saved entry'][i]:['Current owner: alex','crontab -l reads saved entries','No saved crontab is normal'][i]);});
}
function fields(b,backup){
 const {D,w,k,status}=b;
 const fld=['minute','hour','day','month','weekday'],val=backup?['0','23','*','*','*']:['*/15','*','*','*','1-5'];
 const blocks=fld.map((s,j)=>{const x=-248+j*124,r=D.R(w,x-57,-141,114,50,paper,7);D.X(w,x,-122,s,'sm',ink);D.X(w,x,-100,val[j],'lg',ink);return r;});
 const c=clock(D,w,-177,-5,50);
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((s,j)=>{const x=25+j*40,r=D.R(w,x-18,-39,36,31,'steel',4);D.X(w,x,-19,s,'sm',ink);return r;});
 const msg=D.X(w,144,18,'','head',ink),rule=D.X(w,144,40,'','head',ink);
 return b.finish((i,p)=>{blocks.forEach((r,j)=>D.paint(r,j===[0,1,4][i]?gold:paper));c.set(backup?23:9,backup?0:[0,15,30,45][Math.min(3,Math.floor(p*4))]);days.forEach((r,j)=>D.paint(r,i===2&&(backup||j<5)?mint:muted));msg.set(backup?'Daily 23:00':'00 · 15 · 30 · 45');rule.set(i===2?(backup?'Every day':'Weekdays only'):'Scheduler timezone');status.set(backup?['Minute 0','Hour 23','Every day · absolute script path'][i]:['Match four minute boundaries','Any hour matches','Monday to Friday only'][i]);});
}
function evidence(b,backup){
 const {D,w,k,status}=b;
 const a=doc(D,w,-213,-56,'Dispatch',['CRON CMD','command starts'],174),m=machine(D,w,0,-54,backup?'Backup job':'Health check','separate result');
 const out=doc(D,w,218,-56,backup?'Backup proof':'health.log',backup?['Result evidence','restore test?']:['Output','ready'],174);
 arrow(D,w,-124,-56,-73,-56);arrow(D,w,73,-56,128,-56);
 const sig=token(D,w,'start'),result=token(D,w,'output');
 const lamp=D.O(out.g.g,0,36,7,'steel');
 return b.finish((i,p)=>{k.vis(sig.g,i===0?1:0);sig.move(-124+51*p,-94);k.vis(result.g,i===1?1:0);result.move(73+55*p,-94);D.paint(lamp,i===2?mint:muted);out.fields[0].set(i===2?(backup?'Test restore':'Output captured'):'Separate evidence');out.fields[1].set(i===2?(backup?'Verify actual data':'ready'):'not checked yet');status.set(backup?['Dispatch ≠ backup success','Inspect result, not just cron','Restore test verifies recoverability'][i]:['Cron log: command dispatched','Script output is redirected','health.log reports ready'][i]);});
}
function queue(b,cancel){
 const {D,w,k,status}=b;
 const c=clock(D,w,-230,-54,58);
 const bin=D.g(w,80,-42);D.R(bin.g,-138,-92,276,184,'navy',9);D.R(bin.g,-125,-74,250,144,paper,7);D.X(bin.g,0,-51,'Pending at queue','lg',ink);
 const item=D.g(bin.g,0,0);D.R(item.g,-112,-33,224,64,'amber',5);D.X(item.g,0,-10,'Job 1 · alex','head',ink);D.X(item.g,0,13,'Tomorrow 14:30','head',ink);
 const empty=D.X(bin.g,0,-1,'No pending jobs','lg',ink);
 const outside=token(D,w,cancel?'job 1':'submit');arrow(D,w,-156,-54,-64,-54);const done=D.pill(w,252,39,'',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{c.set(14,30);k.vis(item,cancel?i===0?1:i===1?1-ramp(p,0,.65):0:i===0?0:1);k.vis(empty,cancel?i===2?1:0:i===0?1:0);k.vis(outside.g,i===1?1:0);outside.move(cancel?155+100*p:-156+92*p,-139);done.set(cancel?i===2?'Removed':'Pending':i===2?'atq: 1':'Once');status.set(cancel?['Inspect pending job ID 1','atrm 1 removes pending job','atq: queue empty'][i]:['Submit command and future time','Job 1 stored in pending queue','atq verifies scheduled job'][i]);});
}
function timer(b,verify){
 const {D,w,k,status}=b;
 const c=clock(D,w,-242,-51,52);
 const tm=doc(D,w,-28,-67,'backup.timer',verify?['NEXT 23:00','Persistent=true']:['OnCalendar','23:00 daily'],184);
 const sv=doc(D,w,213,-67,'backup.service',['User=alex','ExecStart=script'],178);
 arrow(D,w,-183,-51,-126,-51);arrow(D,w,70,-67,121,-67);
 const pulse=token(D,w,'activate');
 const note=D.pill(w,107,35,'',{size:'head',tone:paper,colour:ink});
 return b.finish((i,p)=>{c.set(23,0);k.vis(pulse.g,i===1||i===2?1:0);pulse.move(i===1?-183+57*p:70+51*p,-126);tm.fields[0].set(verify?i===1?'Missed calendar':'NEXT 23:00':'OnCalendar');tm.fields[1].set(verify?i===1?'Catch-up possible':'Persistent=true':'23:00 daily');sv.fields[0].set(verify&&i===2?'Journal: finished':'User=alex');sv.fields[1].set(verify&&i===2?'Dry-run only':'ExecStart=script');note.set(verify?['Next activation','Persistent calendar','Past outcome'][i]:['Timer defines when','Calendar matches','Service defines work'][i]);status.set(verify?['Timer list shows upcoming activation','Persistent may catch up after downtime','Journal: previous service dry-run'][i]:['Timer unit defines the trigger','Daily calendar match at 23:00','The service runs the command as alex'][i]);});
}
export function schedulingScene(part,k){
 const key=part.scene.match(/^scheduling-(\d-\d)$/)?.[1];
 if(!info[key])return null;
 const b=base(part,k,key);
 switch(key){
 case '1-1':return recurring(b);
 case '1-2':return choose(b);
 case '2-1':return table(b,false);
 case '2-2':return table(b,true);
 case '3-1':return fields(b,false);
 case '3-2':return evidence(b,false);
 case '4-1':return queue(b,false);
 case '4-2':return queue(b,true);
 case '5-1':return timer(b,false);
 case '5-2':return timer(b,true);
 case '6-1':return fields(b,true);
 case '6-2':return evidence(b,true);
 default:return null;
 }
}
