import { editMergeFile, hasMarkers, mergeRun, mergeStart, resolution } from '../sim/merge-sim.js';
import { head } from '../sim/remote-sim.js';

const merge='git merge feature/search';
const joined=s=>s.objects[head(s)].parents?.length===2;
const solved=s=>joined(s)&&Object.entries(resolution).every(([name,text])=>s.objects[head(s)].files[name]===text);
const outcomes=['Fast-forward','Merge commit','Conflict','Already up to date'];
const expectedSort=[0,1,2,3];
const markerNames=['Ours start','Base start','Divider','Theirs end'];
const markerTypes={'<<<<<<<':0,'|||||||':1,'=======':2,'>>>>>>>':3};
const specs=[
 ['ff','Classify each rail before running a merge. Use the branch tips and the changed lines.',
  s=>s.sorted,'When can Git slide main forward?',['Main is an ancestor of the incoming tip.','Both branches changed the same line.'],0],
 ['ff','Fast-forward, verify the photo count, then try --ff-only on diverged branches.',
  s=>s.fastVerified&&s.rejected&&s.next==='integrate','Does a fast-forward create a commit?',['Yes, with two parents.','No, it moves the branch pointer.'],1],
 ['clean','Merge the branches. Check the shared base and identify both parents.',
  s=>joined(s)&&s.parentsCorrect,'Why does Git read the common ancestor?',['To choose the newest date.','To see which side changed each line.'],1],
 ['markers','Label both conflict blocks in diff3 view and identify Sam’s side.',
  s=>s.annotated,'What follows <<<<<<< HEAD in a merge?',['The current branch’s lines.','The incoming branch’s lines.'],0],
 ['all','Combine the app title as My Notes App. Take incoming README and keep current search. Stage, commit, then verify abort.',
  s=>s.savedResolution&&s.abortVerified,'Which command abandons an in-progress merge?',['git checkout --ours app.js','git merge --abort'],1],
 ['recap','Merge feature/search, then feature/filters. Keep the current search limit, inspect the graph, and push in the simulator.',
  s=>s.fastForwarded&&joined(s)&&s.graphChecked&&s.server.main===head(s)&&
    s.desk['search.js']==='export const limit = 8;\n'&&!Object.values(s.desk).some(hasMarkers),
  'What do you check before pushing?',['The graph, tests and the resolved tree.','Only the branch name.'],0],
];
export const mergeTasks=specs.map(([fixture,hint,goal,question,options,answer],index)=>({
 kind:'merge-'+index,start:()=>({...mergeStart(fixture),exercise:index}),hint,goal,
 success:'Merge exercise verified.',
 check:{question,options,answer},
}));

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const button=(id,label,value='')=>`<button type="button" class="btn btn--sm" data-action="merge-${id}" data-file="${esc(value)}">${esc(label)}</button>`;
const cmd=value=>button('command',value,value);
const select=(key,label,choices)=>`<fieldset class="merge-choices"><legend>${esc(label)}</legend>${choices.map((choice,i)=>
 `<label><input type="radio" name="${esc(key)}" value="${i}" required> ${esc(choice)}</label>`).join('')}</fieldset>`;
const blockPattern=/^<<<<<<<[^\n]*\n([\s\S]*?)(?:^\|{7}[^\n]*\n[\s\S]*?)?^=======[^\n]*\n([\s\S]*?)^>>>>>>>[^\n]*(?:\n|$)/gm;
export function replaceMergeBlock(text,index,side) {
 let count=0;
 return text.replace(blockPattern,(whole,ours,theirs)=>{
  if(count++!==index)return whole;
  return side==='ours'?ours:side==='theirs'?theirs:ours+theirs;
 });
}

const form=(id,fields,label)=>`<form data-merge-form="${id}">${fields}<button class="btn btn--sm">${label}</button></form>`;

export function mergeControls(s) {
 const {exercise,pending}=s;
 const parts=[];
 if(exercise===0) return form('sort',[
  ['A → main → search','Only search advanced.'],
  ['A → main / search','Both advanced and changed separate files.'],
  ['A → main / search','Both advanced and rewrote the same line.'],
  ['A → search → main','Main already contains search.'],
 ].map(([rail,label],i)=>`<div><code class="merge-sort-card" draggable="true" data-merge-card="${i}">${rail}</code>${select('case'+i,label,outcomes)}</div>`).join('')+`<div class="merge-sort-bins" aria-label="Drop an outcome">${outcomes.map((outcome,i)=>`<span data-merge-bin="${i}">${outcome}</span>`).join('')}</div>`,'Check outcomes');
 if(exercise===1){
  if(!s.fastVerified&&s.kind==='ff'){
   parts.push(cmd('git switch main'),cmd(merge));
   if(s.join==='Fast-forward')parts.push(form('count',select('count','How many new commits did Git create?',['0','1','2']),'Check count'));
  }else if(s.kind==='ff')parts.push(button('diverge','Open diverged history'));
  else {
   parts.push(cmd('git merge --ff-only feature/search'));
   if(s.rejected)parts.push(form('next',select('next','What preserves both branches’ work?',['Discard main','Integrate the histories','Force push']),'Check next step'));
  }
 }
 if(exercise===2){
  parts.push(cmd('git merge-base main feature/search'),cmd(merge),cmd('git merge --no-edit feature/search'));
  if(pending)parts.push(form('caption',`<label>Merge message <input name="message" required maxlength="120" value="${esc(pending.message)}"></label>`,'Save merge commit'));
  if(joined(s)){
   const {parents}=s.objects[head(s)], choices=Object.keys(s.objects);
   parts.push(cmd('git log --oneline --graph'),cmd('git show --stat HEAD'));
   parts.push(form('parents',select('base','Shared base',choices)+select('ours','First parent (main)',choices)+
     select('theirs','Second parent (incoming)',choices)+`<small>Inspect the graph and compare the IDs. The join has ${parents.length} parents.</small>`,'Check ancestry'));
  }
 }
 if(exercise===3){
  if(!pending)parts.push(cmd('git config merge.conflictStyle diff3'),cmd(merge));
  else {
   parts.push(cmd('git status'));
   const rows=s.desk['app.js'].split('\n').filter(line=>Object.hasOwn(markerTypes,line.slice(0,7)));
   parts.push(`<pre class="merge-code">${esc(s.desk['app.js'])}</pre>`);
   parts.push(form('markers',rows.map((line,i)=>select('marker'+i,`Block ${Math.floor(i/(s.diff3?4:3))+1} · ${line}`,markerNames)).join('')+
    select('sam','Which side contains Sam’s change?',['Current branch (ours)','Incoming branch (theirs)','Base']),'Check markers'));
   if(!s.diff3)parts.push(button('diff3','Retry with the base shown'));
  }
 }
 if(exercise>=4){
  if(!pending){
   if(exercise===4){
    if(!s.savedResolution)parts.push(cmd(merge));
    else if(s.join!=='Aborted')parts.push(button('abort-practice','Try an abort on a fresh tree'));
    else parts.push(button('verify-abort','Verify restored tree'));
   }else parts.push(cmd(merge),cmd('git merge feature/filters'),cmd('git log --oneline --graph'),cmd('git push'));
  }else{
   parts.push(cmd('git status'),cmd('git diff --check'),cmd('git diff --cached --check'),cmd('git commit'),cmd('git merge --abort'));
   if(!s.abortPractice)for(const [file,text] of Object.entries(s.desk)){
    if(!Object.hasOwn(pending.unresolved,file)&&pending.tree[file]===text)continue;
    const blocks=[...text.matchAll(blockPattern)];
    parts.push(`<fieldset class="merge-file"><legend>${esc(file)} · ${Object.hasOwn(pending.unresolved,file)?'Unmerged':'Unstaged edit'}</legend>
     <label>Resolution for ${esc(file)}<textarea rows="${Math.max(3,Math.min(10,text.split('\n').length))}" spellcheck="false" aria-keyshortcuts="Alt+1 Alt+2 Alt+3" data-merge-file="${esc(file)}">${esc(text)}</textarea></label>
     ${blocks.length?'<small>Within a conflict block, use Alt+1 for ours, Alt+2 for theirs, or Alt+3 for both.</small>':''}
     ${blocks.map((_,i)=>`<div role="group" aria-label="Conflict block ${i+1} in ${esc(file)}"><span>Block ${i+1}</span>
      ${['ours','theirs','both'].map(side=>button('accept','Accept '+side,[file,i,side].join(':'))).join('')}</div>`).join('')}
     ${cmd('git add '+file)}</fieldset>`);
   }
  }
 }
 return parts.join('');
}

export function mergeAction(s,id,value) {
 const reply=(state,text,output=[],ok=true)=>({state,text,output,ok});
 if(id==='command'||id==='caption'){
  if(id==='caption'){
   if(!s.pending||!value.message.trim())return reply(s,'Enter a merge message.',[],false);
   const result=mergeRun({...s,pending:{...s.pending,message:value.message.trim()}},'git commit');
   return reply(result.state,result.ok?'Saved merge message.':'Check the terminal before retrying.',['$ git commit',...result.output],result.ok);
  }
  const result=mergeRun(s,value);
  let next=result.state;
  if(next.join==='Fast-forward')next={...next,fastForwarded:true};
  if(value==='git merge --ff-only feature/search'&&result.output.some(line=>line.includes('Not possible to fast-forward')))next={...next,rejected:true};
  if(s.exercise===4&&solved(next))next={...next,savedResolution:true};
  if(s.exercise===5&&joined(next)&&value==='git log --oneline --graph')next={...next,graphChecked:true};
  const feedback=next.pending?.conflicted?'Resolve the files or abort the merge.':result.ok?'':'Check the terminal before retrying.';
  return reply(next,feedback,['$ '+value,...result.output,'# Offline simulator. Git wording may vary by version.'],result.ok);
 }
 if(id==='sort') return reply({...s,sorted:expectedSort.every((answer,i)=>value['case'+i]===String(answer))},'Compare ancestry and overlapping edits before you retry.');
 if(id==='count') return reply({...s,fastVerified:s.join==='Fast-forward'&&value.count==='0'},'Compare the number of photos before and after.');
 if(id==='diverge')return reply({...mergeStart('clean'),exercise:s.exercise,fastVerified:s.fastVerified},'Main and feature/search now have separate changes.');
 if(id==='next')return reply({...s,next:value.next==='1'?'integrate':'retry'},'Both branches contain work worth keeping.');
 if(id==='diff3')return mergeAction({...mergeStart('markers'),exercise:s.exercise,diff3:true},'command',merge);
 if(id==='parents'){
  const choices=Object.keys(s.objects);
  const parents=s.objects[head(s)].parents??[];
  const base=mergeRun(s,'git merge-base HEAD^1 HEAD^2').output[0];
  return reply({...s,parentsCorrect:choices[value.base]===base&&choices[value.ours]===parents[0]&&choices[value.theirs]===parents[1]},'Use HEAD’s two parent IDs and their common base.');
 }
 if(id==='markers'){
  const lines=s.desk['app.js'].split('\n').filter(line=>Object.hasOwn(markerTypes,line.slice(0,7)));
  const annotated=s.diff3&&lines.length===8&&lines.every((line,i)=>value['marker'+i]===String(markerTypes[line.slice(0,7)]))&&value.sam==='0';
  return reply({...s,annotated},'Compare each marker and the name after it.');
 }
 if(id==='accept'){
  const [file,index,side]=value.split(':');
  return reply(editMergeFile(s,file,replaceMergeBlock(s.desk[file],Number(index),side)),'Review the edit, then stage the file.');
 }
 if(id==='abort-practice'){
  const fresh=mergeStart('conflict');
  const next={...fresh,exercise:4,savedResolution:true,abortPractice:true,original:fresh.desk};
  return mergeAction(next,'command',merge);
 }
 if(id==='verify-abort'){
  const restored=s.join==='Aborted'&&s.original&&Object.keys(s.original).every(file=>s.original[file]===s.desk[file]);
  return reply({...s,abortVerified:restored},restored?'The working tree matches the pre-merge tree.':'Abort the merge first.');
 }
 return reply(s,'Choose a merge action.',[],false);
}
