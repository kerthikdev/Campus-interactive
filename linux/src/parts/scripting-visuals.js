// Bespoke, deterministic scenes for the Shell Scripting lessons.
// These draw a fictional interpreter and data. They never evaluate a shell command.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';

const ink='#24374a',paper='#fffaf0',mint='#a9e6c9',blue='#9ccaff',gold='#ffdf94',rose='#ffb4a9',muted='#a9b7bd';
const START=[0,4600,9400], END=15000;
const phaseAt=t=>t<START[1]?0:t<START[2]?1:2;
const progress=(t,i)=>ramp(t,START[i]+180,START[i]+1550);

function board(part,k,captions){
 const D=draw(k),w=D.world('#f5e9d7','#dcc39d',['#d4b78d','#b39773'],162);
 D.R(w,-308,-208,616,50,ink,12);
 D.X(w,0,-176,part.label,'xl');
 const labels=part.visual.slice(1,4).map(v=>String(v).split('|').join(' → '));
 const chips=labels.map((name,i)=>{
  const g=D.g(w,(i-1)*205,143);
  const bg=D.R(g.g,-99,-17,198,34,paper,8);
  D.X(g.g,-82,5,String(i+1),'head',ink);
  const text=name.length>23?name.slice(0,21)+'…':name;
  D.X(g.g,8,5,text,text.length>16?'sm':'head',ink);
  k.info(g,name,captions[i]+'. '+part.key);
  g.g.dataset.explorePhase=String(i);
  return bg;
 });
 const cap=D.cap();
 return {D,w,k,finish(fn){return [END,t=>{
  const i=phaseAt(t);chips.forEach((bg,n)=>D.paint(bg,n===i?gold:paper));
  fn(i,t);tell(cap,t,captions.map((line,n)=>[START[n],line]));
  k.look=0;
 },END*.82];}};
}
function card(D,w,x,y,width,height,title){
 const g=D.g(w,x,y),bg=D.R(g.g,-width/2,-height/2,width,height,paper,10);
 D.R(g.g,-width/2+6,-height/2+6,width-12,26,ink,6);
 D.X(g.g,0,-height/2+24,title,'head');
 return {g,bg,x,y};
}
function label(D,g,x,y,text,size='head',colour=ink){return D.X(g.g??g,x,y,text,size,colour);}
function line(D,w,x1,y1,x2,y2,colour=ink,width=3){
 const head=8, dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 const x=x2-head*ux,y=y2-head*uy;
 return D.L(w,'M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x+5*uy)+' '+(y-5*ux)+'L'+x2+' '+y2+'L'+(x-5*uy)+' '+(y+5*ux),colour,width);
}
function arrowColour(node,colour){node.style.stroke=colour;}
function sourceFile(D,w,x,y,name,code,width=190){
 const p=D.paper(w,width,132,'white');
 p.move(x,y);
 label(D,p,0,-43,name,'head');
 const highlights=code.map((text,i)=>{
  const r=D.R(p.g,-width/2+10,-24+i*23,width-20,20,'#e3e8e5',3);
  label(D,p,0,-10+i*23,text,text.length>22?'sm':'head');
  return r;
 });
 return {p,highlights};
}
function lamp(D,g,x,y){return D.O(g.g??g,x,y,6,muted);}
function badge(D,w,x,y,value,tone=paper){return D.pill(w,x,y,value,{size:'head',tone,colour:ink});}
function check(D,g,x,y,colour=ink){return D.L(g.g??g,'M'+(x-8)+' '+y+'l5 5 10 -11',colour,4);}
function cross(D,g,x,y,colour=ink){return D.L(g.g??g,'M'+(x-7)+' '+(y-7)+'l14 14m0 -14l-14 14',colour,4);}
function between(t,i,a,b){const q=progress(t,i);return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];}

// 1.1: on direct invocation the shebang controls the interpreter handoff.
function shebang(part,k){
 const b=board(part,k,['Script contains an interpreter line','Shebang selects /bin/bash','Bash reads and executes echo']);
 const {D,w}=b;
 const script=sourceFile(D,w,-212,-28,'health.sh',['#!/bin/bash','echo ready'],188);
 const interp=card(D,w,0,-28,166,132,'Interpreter');
 D.R(interp.g.g,-54,-17,108,57,'dark',7);
 label(D,interp.g,0,3,'/bin/bash','head',mint);label(D,interp.g,0,25,'reader','sm',paper);
 const commands=card(D,w,212,-28,164,132,'Command');
 D.R(commands.g.g,-57,-17,114,56,'#d6e4dc',7);
 label(D,commands.g,0,6,'echo ready','head');
 const output=badge(D,w,212,47,'ready',mint);
 const a=line(D,w,-116,-28,-86,-28),c=line(D,w,86,-28,126,-28);
 const token=D.ball(w,8,'teal');
 const note=badge(D,w,0,98,'Direct invocation uses the shebang');
 return b.finish((i,t)=>{
  script.highlights.forEach((r,n)=>D.paint(r,n===0&&i<2||n===1&&i===2?gold:'#e3e8e5'));
  D.paint(interp.bg,i===1?mint:paper);D.paint(commands.bg,i===2?mint:paper);
  arrowColour(a,i>0?'#278075':ink);arrowColour(c,i===2?'#278075':ink);
  const pos=i===0?[-116,-28]:i===1?between(t,1,[-116,-28],[-86,-28]):between(t,2,[86,-28],[126,-28]);
  token.move(...pos);k.vis(output,i===2?progress(t,2):0);
  note.set(i===0?'Read the file before executing':i===1?'Kernel selects the interpreter':'Bash interprets the script commands');
 });
}

// 1.2: explicit Bash invocation reads a readable file, then output appears.
function execution(part,k){
 const b=board(part,k,['Readable health.sh is the input','bash health.sh reads the file','Terminal receives ready']);
 const {D,w}=b;
 const src=sourceFile(D,w,-205,-20,'health.sh',['#!/bin/bash','echo ready'],176);
 const permit=badge(D,w,-205,65,'Read access',mint);
 const term=D.term(w,-80,-113,378,5,'Virtual terminal');
 const connector=line(D,w,-113,-20,-86,-20);
 const dot=D.ball(w,8,'teal');
 const note=badge(D,w,80,91,'Explicit interpreter reads the file');
 return b.finish((i,t)=>{
  src.highlights.forEach((bg,n)=>D.paint(bg,n===1&&i>0?gold:'#e3e8e5'));
  note.set(i===0?'Readable file · no execute bit needed':i===1?'Bash interprets the command':'Output: ready');
  term.set(0,i>0?'$ bash health.sh':'$ cat health.sh');
  term.set(1,i===0?'#!/bin/bash':'',paper);
  term.set(2,i===0?'echo ready':i===2?'ready':'Reading script…',i===2?mint:paper);
  term.set(3,i===2?'$':'');term.set(4,'');
  dot.move(...(i===0?[-113,-20]:between(t,1,[-113,-20],[-85,-20])));
  D.paint(permit.r,i>0?mint:gold);arrowColour(connector,i>0?'#278075':ink);
 });
}

function exportValue(part,k){
 const b=board(part,k,['Assign text to CAMPUS','Export puts it in the environment','Child receives CAMPUS=media']);
 const {D,w}=b;
 const parent=card(D,w,-138,-21,286,154,'Parent shell');
 const child=card(D,w,181,-21,226,154,'Child command');
 label(D,parent.g,-61,-26,'Shell variable','head');
 const parentSlot=D.R(parent.g.g,-123,-16,110,44,'#dbe4e4',6);
 const parentText=label(D,parent.g,-68,10,'','head');
 label(D,parent.g,61,-26,'Exported env','head');
 const parentEnv=D.R(parent.g.g,4,-16,123,44,'#dbe4e4',6);
 const envText=label(D,parent.g,66,10,'','head');
 label(D,child.g,0,-24,'Inherited env','head');
 const childSlot=D.R(child.g.g,-93,-16,186,44,'#dbe4e4',6);
 const childText=label(D,child.g,0,10,'','head');
 const a=line(D,w,-152,-9,-129,-9),c=line(D,w,9,-9,65,-9);
 const token=D.ball(w,8,'teal');
 const note=badge(D,w,0,86,'CAMPUS is text, not a file');
 return b.finish((i,t)=>{
  D.paint(parentSlot,mint);parentText.set(i===0?'media':'media');
  D.paint(parentEnv,i>0?mint:'#dbe4e4');envText.set(i>0?'CAMPUS':'Not exported');
  D.paint(childSlot,i===2?mint:'#dbe4e4');childText.set(i===2?'CAMPUS=media':'Not inherited yet');
  arrowColour(a,i>0?'#278075':muted);arrowColour(c,i===2?'#278075':muted);
  const pos=i===0?[-206,-8]:i===1?between(t,1,[-152,-9],[-129,-9]):between(t,2,[9,-9],[65,-9]);
  token.move(...pos);k.vis(token,i===0?0:1-progress(t,i));
  note.set(i===0?'Local variable exists in the shell':i===1?'export marks it for child processes':'Child has an inherited copy');
 });
}
function quoteExpand(part,k){
 const b=board(part,k,['REPORT stores Campus report','Double quotes expand one word','Single quotes keep literal $REPORT']);
 const {D,w}=b;
 const value=badge(D,w,0,-118,'REPORT = Campus report',gold);
 const L=D.term(w,-297,-64,280,4,'Double quotes');
 const R=D.term(w,17,-64,280,4,'Single quotes');
 line(D,w,-48,-96,-158,-73);line(D,w,48,-96,158,-73);
 const slotL=badge(D,w,-157,89,'Not yet expanded'),slotR=badge(D,w,157,89,'Not evaluated');
 const token=D.ball(w,7,'teal');
 return b.finish((i,t)=>{
  L.set(0,'$ echo "$REPORT"');L.set(1,i>0?'Campus report':'',mint);L.set(2,'');L.set(3,'');
  R.set(0,"$ echo '$REPORT'");R.set(1,i===2?'$REPORT':'',mint);R.set(2,'');R.set(3,'');
  slotL.set(i>0?'1 word · Campus report':'Awaiting expansion');slotR.set(i===2?'Literal · $REPORT':'Awaiting evaluation');
  D.paint(slotL.r,i>0?mint:paper);D.paint(slotR.r,i===2?mint:paper);
  const pos=i===0?[0,-118]:i===1?between(t,1,[-48,-96],[-158,-73]):between(t,2,[48,-96],[158,-73]);
  token.move(...pos);k.vis(token,i>0?1-progress(t,i):0);
  D.paint(value.r,i===0?gold:paper);
 });
}
function conditional(part,k){
 const b=board(part,k,['if tests the command exit status','Existing path: status 0 → then','Missing path: nonzero → else']);
 const {D,w}=b;
 D.P(w,'M0 -130L114 -84L0 -38L-114 -84Z',paper);
 label(D,w,0,-91,'[ -f "$1" ]','lg');
 label(D,w,0,-70,'test status','sm');
 const pathL=D.L(w,'M0 -38V-10H-163V15',muted,4);
 const pathR=D.L(w,'M0 -38V-10H163V15',muted,4);
 label(D,w,-125,-19,'0 · true','head');label(D,w,125,-19,'nonzero · false','head');
 const yes=card(D,w,-163,55,212,82,'then');
 const no=card(D,w,163,55,212,82,'else');
 const ytext=label(D,yes.g,0,21,'echo found','lg'),ntext=label(D,no.g,0,21,'echo missing','lg');
 const dot=D.ball(w,9,'teal');
 const note=badge(D,w,0,111,'Independent examples');
 return b.finish((i,t)=>{
  arrowColour(pathL,i===1?'#278075':muted);arrowColour(pathR,i===2?'#b97731':muted);
  D.paint(yes.bg,i===1?mint:paper);D.paint(no.bg,i===2?gold:paper);
  ytext.colour(i===1?'#1f5d52':ink);ntext.colour(i===2?'#8f4d24':ink);
  const p=progress(t,i),x=i===1?-163:i===2?163:0;
  dot.move(i===0?0:p<.33?0:x*Math.min(1,(p-.33)/.67),i===0?-38:p<.33?-38+28*p/.33:-10+25*Math.max(0,(p-.8)/.2));
  note.set(i===0?'A test, not a printed string':i===1?'Run A: only then executes':'Run B: only else executes');
 });
}
function outcomes(part,k){
 const b=board(part,k,['Two independent path inputs','Test each path with [ -f ]','Compare found with missing']);
 const {D,w}=b;
 const items=[['report.txt','Present','0','found',mint],['missing.txt','Absent','1','missing',gold]];
 const rows=items.map((row,n)=>{
  const y=-84+n*91;
  const frame=card(D,w,0,y,562,77,n===0?'Run A · existing file':'Run B · missing file');
  const file=D.paper(frame.g.g,46,36,'white',1);file.move(-229,12);
  label(D,frame.g,-154,18,row[0],'head');
  const testBox=D.R(frame.g.g,-45,-2,85,31,'#e1e7e5',5);
  label(D,frame.g,-2,18,'-f','head');
  const light=lamp(D,frame.g,67,12);
  const result=D.R(frame.g.g,111,-2,146,31,'#e1e7e5',5);
  const text=label(D,frame.g,184,18,'','head');
  line(D,frame.g.g,41,12,58,12);line(D,frame.g.g,78,12,106,12);
  const dot=D.ball(frame.g.g,6,'teal');
  return {frame,file,testBox,light,result,text,dot,row};
 });
 const note=badge(D,w,0,86,'Check both inputs');
 return b.finish((i,t)=>{
  rows.forEach(({frame,testBox,light,result,text,dot,row})=>{
   D.paint(frame.bg,paper);D.paint(testBox,i>0?gold:'#e1e7e5');D.paint(light,i>0?row[4]:muted);
   D.paint(result,i===2?row[4]:'#e1e7e5');text.set(i===2?row[3]:i===1?'status '+row[2]:'Awaiting test');
   dot.move(i===0?-94:i===1?-94+136*progress(t,1):80+28*progress(t,2),12);
  });
  note.set(i===0?'Quote the entire path argument':i===1?'One true test, one false test':'Expected output from both branches');
 });
}

function loopPlan(part,k){
 const b=board(part,k,['Two filenames form the input list','name receives draft.txt','name advances to report.txt']);
 const {D,w}=b;
 const queue=card(D,w,-191,-24,206,144,'Input list');
 const current=card(D,w,90,-24,306,144,'One loop body');
 const files=['draft.txt','report.txt'].map((name,i)=>{
  const g=D.g(queue.g.g,0,-10+i*40),bg=D.R(g.g,-80,-13,160,28,'#dce7e5',5);
  label(D,g,0,6,name,'head');return bg;
 });
 label(D,current.g,-81,-17,'name','head');
 const slot=D.R(current.g.g,-142,-7,121,34,'#dce7e5',5);
 const value=label(D,current.g,-81,15,'','head');
 line(D,current.g.g,-15,9,15,9);
 D.R(current.g.g,22,-7,114,34,'dark',5);label(D,current.g,79,14,'echo "$name"','sm',mint);
 const note=badge(D,w,90,76,'Body runs once per item');
 const rail=line(D,w,-88,-21,-66,-21,'#278075',4),dot=D.ball(w,8,'teal');
 const feedback=D.X(w,-191,78,'','head',ink);
 return b.finish((i,t)=>{
  files.forEach((r,n)=>D.paint(r,i===n+1?gold:i>n+1?mint:'#dce7e5'));
  D.paint(slot,i?gold:'#dce7e5');
  value.set(i===0?'Awaiting item':i===1?'draft.txt':'report.txt');
  feedback.set(i===0?'2 items':i===1?'1 processed':'2 processed');
  note.set(i===0?'No unlimited input list':i===1?'First bounded iteration':'Second and final item');
  dot.move(-88+22*progress(t,i),-21);k.vis(dot,i?1:0);arrowColour(rail,i?'#278075':muted);
 });
}
function loopRun(part,k){
 const b=board(part,k,['Iteration 1 prints draft.txt','Iteration 2 prints report.txt','List exhausted → done']);
 const {D,w}=b;
 const slotX=-224;
 const list=card(D,w,slotX,-27,153,161,'Loop inputs');
 const fileRows=['draft.txt','report.txt'].map((name,i)=>{
  const g=D.g(list.g.g,0,-16+40*i),r=D.R(g.g,-62,-13,124,25,'#dbe4e4',4);
  label(D,g,0,5,name,'head');return r;
 });
 const terminal=D.term(w,-106,-109,405,5,'Output order');
 const token=D.ball(w,7,'teal');
 const note=badge(D,w,0,100,'Bounded: two iterations');
 line(D,w,-147,-18,-108,-18);
 return b.finish((i,t)=>{
  fileRows.forEach((r,n)=>D.paint(r,n<i?mint:n===i?gold:'#dbe4e4'));
  terminal.set(0,'$ bash loop.sh');
  terminal.set(1,'draft.txt',i===2?mint:paper);
  terminal.set(2,i>0?'report.txt':'',i===2?mint:paper);
  terminal.set(3,i===2?'# done':'',mint);terminal.set(4,'');
  token.move(-147+39*progress(t,i),-18);k.vis(token,i<2?1:0);
  note.set(i===0?'1 of 2 printed':i===1?'2 of 2 printed':'No items remain · loop ends');
 });
}
function functionDefinition(part,k){
 const b=board(part,k,['greet() defines reusable behavior','Function parameter $1 receives a value','Echo produces one greeting']);
 const {D,w}=b;
 const def=sourceFile(D,w,-166,-24,'greet.sh',['greet() {','echo "Hello, $1"','}'],246);
 const call=card(D,w,143,-63,238,88,'Function call');
 label(D,call.g,0,15,'greet "$1"','head');
 const param=card(D,w,143,37,238,94,'Parameter slot');
 const paramSlot=D.R(param.g.g,-93,-2,186,32,'#dce7e5',5);
 const paramText=label(D,param.g,0,18,'$1 → supplied value','head');
 const trail=line(D,w,143,-18,143,-12,'#278075',3);
 const result=badge(D,w,0,100,'Function parameters belong to the call');
 const dot=D.ball(w,7,'teal');
 return b.finish((i,t)=>{
  def.highlights.forEach((r,n)=>D.paint(r,(i===0&&n!==1||i>0&&n===1)?gold:'#e3e8e5'));
  D.paint(call.bg,i===1?mint:paper);D.paint(paramSlot,i?mint:'#dce7e5');
  paramText.set(i===0?'$1 · parameter':i===1?'$1 = team name':'Hello, team name');
  result.set(i===0?'Define once; call many times':i===1?'The function receives its own $1':'Last echo produces output');
  dot.move(143,-18+6*progress(t,i));k.vis(dot,i===1?1:0);arrowColour(trail,i?'#278075':muted);
 });
}
function functionCalls(part,k){
 const b=board(part,k,['Call greet with a simple argument','Quoted Media Team is one argument','Both calls produce complete greetings']);
 const {D,w}=b;
 const rows=[['Ava','Hello, Ava'],['Media Team','Hello, Media Team']].map(([value,output],n)=>{
  const y=-76+n*95;
  const r=card(D,w,0,y,572,83,n===0?'greet Ava':'greet "Media Team"');
  const source=D.R(r.g.g,-266,-6,150,36,gold,5);label(D,r.g,-191,17,n===0?'Ava':'"Media Team"','head');
  line(D,r.g.g,-110,12,-78,12);
  const slot=D.R(r.g.g,-72,-6,145,36,'#e3e8e5',5);
  const slotTxt=label(D,r.g,0,17,'','head');
  line(D,r.g.g,79,12,111,12);
  const result=D.R(r.g.g,117,-6,149,36,'#e3e8e5',5);
  const out=label(D,r.g,192,17,'','sm');
  const dot=D.ball(r.g.g,6,'teal');
  return {source,slot,slotTxt,result,out,dot,value,output};
 });
 const note=badge(D,w,0,97,'One parameter per invocation');
 return b.finish((i,t)=>{
  rows.forEach((r,n)=>{
   const visible=i>=n,done=i===2||n===0&&i===1;
   D.paint(r.slot,visible?mint:'#e3e8e5');r.slotTxt.set(visible?'$1 = '+r.value:'Awaiting call');
   D.paint(r.result,done?mint:'#e3e8e5');r.out.set(done?r.output:'Awaiting greeting');
   r.dot.move(-110+32*progress(t,i),12);k.vis(r.dot,visible&&!done?1:0);
  });
  note.set(i===0?'Ava occupies one argument':i===1?'Space preserved in one argument':'Ava and Media Team greet correctly');
 });
}

function syntaxCheck(part,k){
 const b=board(part,k,['Read the proposed script','bash -n parses syntax only','Syntax valid; no action executes']);
 const {D,w}=b;
 const file=sourceFile(D,w,-172,-28,'safe.sh',['#!/bin/bash','set -eu','printf "Would publish..."'],252);
 const parser=card(D,w,137,-37,264,122,'Bash parser');
 const term=D.R(parser.g.g,-112,-17,224,40,'dark',6);
 label(D,parser.g,0,8,'bash -n safe.sh','head',mint);
 const status=badge(D,w,137,37,'Not checked');
 const locked=card(D,w,137,79,264,43,'No execution');
 const note=badge(D,w,-172,64,'Read code before checking');
 const a=line(D,w,-39,-37,0,-37),dot=D.ball(w,7,'teal');
 return b.finish((i,t)=>{
  file.highlights.forEach((r,n)=>D.paint(r,i===0?gold:i===1&&n===0?mint:'#e3e8e5'));
  D.paint(parser.bg,i===1?gold:paper);D.paint(status.r,i===2?mint:paper);
  status.set(i===0?'Awaiting parser':i===1?'Parsing tokens…':'Syntax OK');
  note.set(i===0?'Review commands and side effects':i===1?'Parsing never runs printf':'Runtime behavior not yet tested');
  D.paint(locked.bg,i===2?mint:paper);
  dot.move(-39+39*progress(t,i),-37);k.vis(dot,i===1?1:0);arrowColour(a,i>0?'#278075':muted);
 });
}
function dryRun(part,k){
 const b=board(part,k,['Choose report.txt as the input','Script prints the proposed action','Output is preview only; no file changes']);
 const {D,w}=b;
 const file=D.paper(w,96,112,'white',3);file.move(-225,-21);label(D,file,0,-35,'report.txt','head');
 const term=D.term(w,-144,-113,444,4,'Preview terminal');
 const msg=badge(D,w,78,46,'Awaiting dry run');
 const note=badge(D,w,0,98,'Training file stays unchanged');
 const lock=D.g(w,-224,55);D.R(lock.g,-15,-8,30,22,gold,4);D.L(lock.g,'M-7 -8v-8q7 -11 14 0v8',ink,4);D.O(lock.g,0,3,3,'dark');
 const token=D.ball(w,8,'teal');line(D,w,-173,-21,-146,-21);
 return b.finish((i,t)=>{
  term.set(0,i>0?'$ bash safe.sh report.txt':'$ cat safe.sh');
  term.set(1,i===0?'printf "Would publish…"':i>0?'Would publish: report.txt':'',i>0?mint:paper);
  term.set(2,i===2?'$ echo $?':'');term.set(3,i===2?'0':'',mint);
  D.paint(msg.r,i===2?mint:i===1?gold:paper);msg.set(i===0?'Input selected':i===1?'Proposed action printed':'No publication performed');
  note.set(i===0?'Review input first':i===1?'Dry run = deliberate no-change path':'Exit success and unchanged input');
  token.move(-173+27*progress(t,1),-21);k.vis(token,i===1?1:0);
  D.paint(lock.g.querySelector('rect'),mint);
 });
}
function reviewScript(part,k){
 const b=board(part,k,['Interpreter is Bash','The only command is echo','Effect is print only; syntax checked']);
 const {D,w}=b;
 const file=sourceFile(D,w,-168,-30,'health.sh',['#!/bin/bash','echo ready'],228);
 const list=card(D,w,139,-25,260,190,'Review checklist');
 const entries=[['Bash interpreter','#!/bin/bash'],['Only echo','echo ready'],['Effect','Print only']];
 const status=entries.map(([title,value],i)=>{
  const y=-34+i*49;
  const row=D.R(list.g.g,-113,y-11,226,39,'#e3e8e5',5);
  label(D,list.g,-18,y+2,title,'head');label(D,list.g,-18,y+17,value,'sm');
  const mark=check(D,list.g,91,y+8,'#278075');
  return {row,mark};
 });
 const note=badge(D,w,0,95,'Review before trying');
 return b.finish((i,t)=>{
  file.highlights.forEach((r,n)=>D.paint(r,i===0&&n===0||i===1&&n===1?gold:i===2?mint:'#e3e8e5'));
  status.forEach(({row,mark},n)=>{D.paint(row,n===i?gold:n<i?mint:'#e3e8e5');k.vis(mark,n<=i?progress(t,i):0);});
  note.set(i===0?'Identify the interpreter':i===1?'Read commands; identify side effects':'bash -n checks syntax without execution');
 });
}
function confirmResult(part,k){
 const b=board(part,k,['Run the reviewed health check','Check immediate exit status','Record ready and status 0 together']);
 const {D,w}=b;
 const term=D.term(w,-300,-110,337,5,'Virtual health check');
 const record=card(D,w,190,-28,225,154,'Evidence record');
 const row1=D.R(record.g.g,-96,-22,192,33,'#e3e8e5',6),row2=D.R(record.g.g,-96,16,192,33,'#e3e8e5',6);
 const output=label(D,record.g,0,-1,'Expected output','head'),status=label(D,record.g,0,37,'Exit status','head');
 const a=line(D,w,42,-28,72,-28),dot=D.ball(w,7,'teal');
 const note=badge(D,w,0,98,'Output and status are separate checks');
 return b.finish((i,t)=>{
  term.set(0,'$ bash health.sh');term.set(1,'ready',mint);
  term.set(2,i>0?'$ echo $?':'');term.set(3,i>0?'0':'',mint);term.set(4,'');
  D.paint(row1,i===2?mint:'#e3e8e5');D.paint(row2,i===2?mint:'#e3e8e5');
  output.set(i===2?'Output: ready':'Expected: ready');status.set(i===2?'Status: 0':'Expected: 0');
  D.paint(record.bg,i===2?mint:paper);
  dot.move(42+30*progress(t,2),-28);k.vis(dot,i===2?1-progress(t,2):0);arrowColour(a,i===2?'#278075':muted);
  note.set(i===0?'Inspect the expected output':i===1?'Read $? before another command':'Success = expected output plus status');
 });
}

const scenes={
 'scripting-1-1':shebang,'scripting-1-2':execution,
 'scripting-2-1':exportValue,'scripting-2-2':quoteExpand,
 'scripting-3-1':conditional,'scripting-3-2':outcomes,
 'scripting-4-1':loopPlan,'scripting-4-2':loopRun,
 'scripting-5-1':functionDefinition,'scripting-5-2':functionCalls,
 'scripting-6-1':syntaxCheck,'scripting-6-2':dryRun,
 'scripting-7-1':reviewScript,'scripting-7-2':confirmResult,
};
export function scriptingScene(part,k){
 const render=scenes[part?.scene];
 return render?render(part,k):null;
}
