// Text processing: show each concrete input record, intermediate stage and
// stdout result from the course's virtual fixtures. Nothing reads a host file.
import {draw} from './worlds.js';
import {ramp,tell} from './art.js';

const ink='#24374a',paper='#fffaf0',gold='#ffdf94',mint='#a9e6c9',blue='#dbeaff',muted='#dce5e0',rose='#f5b2aa';
const beats=[0,4600,9400],duration=15000;
const records=['beta:4','alpha:2','alpha:3'];
const names=['beta','alpha','beta'];
const stages={
 '1-1': ['records.txt',records,'cat',records,'stdout',['Read source · three records','cat copies every line','stdout receives the three lines']],
 '1-2': ['records.txt',records,'grep ^alpha:', ['alpha:2','alpha:3'],'wc -l',['Three records enter grep','Only the alpha prefix matches','wc receives two lines and prints 2'],[1,2]],
 '2-1': ['records.txt',records,'head -n 1',['beta:4'],'stdout',['Original record order','Take the first line','Only beta:4 is printed'],[0]],
 '2-2': ['records.txt',records,'tail -n 1',['alpha:3'],'stdout',['Original record order','Take the last line','Only alpha:3 is printed'],[2]],
 '2-3': ['records.txt',records,'wc -l',['↵ 1','↵ 2','↵ 3'],'stdout',['Three newline-terminated lines','Count newline characters','The final newline count is 3']],
 '3-1': ['records.txt',records,'grep ^alpha:',['alpha:2','alpha:3'],'stdout',['Read each complete line','Keep exact alpha: prefix','Two matching lines reach stdout'],[1,2]],
 '3-2': ['records.txt',records,'grep -v',['beta:4'],'stdout',['Read the same source','Invert the alpha: test','Only the nonmatch remains'],[0]],
 '4-1': ['records.txt',records,'cut -d: -f1',['beta','alpha','alpha'],'stdout',['Colon divides fields 1 and 2','Keep field 1 of each row','Names retain original order']],
 '4-2': ['records.txt',records,'cut -d: -f2',['4','2','3'],'stdout',['Colon divides fields 1 and 2','Keep field 2 of each row','Values retain original order']],
 '5-1': ['names.txt',names,'uniq',names,'stdout',['Read original name order','Compare only adjacent lines','Separated beta lines both remain']],
 '5-2': ['names.txt',names,'sort',['alpha','beta','beta'],'uniq -c',['Read the unsorted names','Sort makes duplicates adjacent','Count each adjacent group']],
 '6-1': ['records.txt',records,'awk -F:',['4','2','3'],'stdout',['Records contain two fields','print $2 projects the value','All three values reach stdout']],
 '6-2': ['records.txt',records,'s += $2',['0 + 2 = 2','2 + 3 = 5'],'END {print s}',['Read all three records','Only alpha values add to s','END prints the total 5'],[1,2]],
 '7-1': ['records.txt',records,'sed s/^alpha:/…/',['beta:4','team:2','team:3'],'stdout',['Read the unchanged file','Replace alpha: prefix with team:','Preview stream; no in-place edit']],
 '7-2': ['records.txt',records,'cat',records,'stdout',['Source still contains alpha:','cat reads original file again','The previous preview did not edit it']],
 '8-1': ['records.txt',records,'grep → cut',['alpha:2','alpha:3'],'cut -d: -f1',['Filter records at their prefix','Two alpha records pass grep','Field 1 yields alpha twice'],[1,2]],
 '8-2': ['records.txt',records,'grep → cut → sort',['alpha','alpha'],'uniq -c',['Only alpha records pass grep','Extract and sort the two names','One adjacent group: count 2'],[1,2]]
};
function panel(D,w,x,title,rows){
 const g=D.g(w,x,-30),bg=D.R(g.g,-91,-88,182,170,paper,10);
 D.R(g.g,-85,-82,170,28,ink,6);D.X(g.g,0,-63,title,title.length>16?'sm':'head',paper);
 const out=rows.map((s,j)=>{
  const r=D.g(g.g,0,-36+j*34),rect=D.R(r.g,-77,-12,154,27,blue,5);
  D.X(r.g,0,6,s,'head',ink);
  return {r,rect};
 });
 return {bg,out};
}
function arrow(D,w,x){return D.L(w,'M'+x+' -31h20m-7 -6l7 6-7 6','#63867f',3);}
export function textScene(part,k){
 const id=part.scene.replace('text-workflow-',''),s=stages[id];
 if(!part.scene.startsWith('text-workflow-')||!s)return null;
 const [source,input,command,middle,sink,captions,keep]=s;
 const output=part.term.slice(1).map(v=>v.trimStart());
 const D=draw(k),w=D.world('#e5f0ed','#bdd9d1',['#a5c9bd','#82a99e'],155),cap=D.cap();
 D.R(w,-308,-207,616,43,ink,10);D.X(w,0,-180,part.label,'xl');
 const panels=[panel(D,w,-204,source,input),panel(D,w,0,command,middle),panel(D,w,204,sink,output)];
 arrow(D,w,-111);arrow(D,w,93);
 const flow=[D.ball(w,6,'teal'),D.ball(w,6,'teal'),D.ball(w,6,'teal')];
 const status=D.pill(w,0,91,'',{size:'head',tone:paper,colour:ink});
 const labels=['Input records','Process stream','Check stdout'];
 const chips=labels.map((name,i)=>{
  const g=D.g(w,(i-1)*205,139),bg=D.R(g.g,-99,-22,198,44,paper,9);
  D.O(g.g,-82,-3,9,'steel');D.X(g.g,-82,1,String(i+1),'sm',ink);
  D.X(g.g,8,4,name,'head',ink);k.info(g,name,captions[i]);g.g.dataset.explorePhase=String(i);return bg;
 });
 return [duration,t=>{
  const i=t<beats[1]?0:t<beats[2]?1:2;
  const p=ramp(t,beats[i]+120,beats[i]+2200);
  chips.forEach((bg,j)=>D.paint(bg,j===i?gold:paper));
  panels.forEach((panel,j)=>{
   D.paint(panel.bg,j===i?gold:paper);
   panel.out.forEach(({r,rect},n)=>{
    const accepted=j!==0||!keep||keep.includes(n);
    const amount=j<i||j===0?1:j>i?0:Math.min(1,Math.max(0,(p-n*.18)*3));
    k.vis(r,amount);
    D.paint(rect,j===0&&i>=1?(accepted?mint:rose):j<=i&&i===2?mint:blue);
   });
  });
  flow.forEach((dot,n)=>{
   const d=Math.min(1,Math.max(0,(p-n*.2)*1.6));
   dot.move(i===1?-112+22*d:93+22*d,-31+n*11-11);
   k.vis(dot,i>0&&d>0&&d<1?1:0);
  });
  status.set(captions[i]);tell(cap,t,captions.map((v,n)=>[beats[n],v]));k.look=0;
 },12400];
}
