import { replaceMergeBlock } from './merge-tasks.js';
import { rebaseRun,rebaseStart,storyMessages } from '../sim/rebase-sim.js';
import { hasMarkers } from '../sim/merge-sim.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const button=(label,command)=>`<button type="button" class="btn btn--sm" data-action="rebase-command" data-file="${esc(command)}">${esc(label)}</button>`;
const form=(id,fields,label)=>`<form data-rebase-form="${id}">${fields}<button class="btn btn--sm">${label}</button></form>`;
const choice=(key,label,options)=>`<label>${esc(label)}<select name="${key}" required><option value="">Choose…</option>${options.map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
const verbs=['pick','reword','edit','squash','fixup','drop'];
const goodConflict=s=>s.onto.id===s.main.id&&s.commits.at(-1)?.tree['search.js']==='const limit = 8;\n';
const tidy=s=>{
 const tree=s.commits.at(-1)?.tree;
 return storyMessages.every((message,i)=>s.commits[i]?.message===message)&&
 s.commits.length===3&&tree&&!Object.hasOwn(tree,'debug.js')&&
 tree['search-box.js']?.includes('export const')&&Object.hasOwn(tree,'results.js')&&Object.hasOwn(tree,'search.test.js');
};
const scenarios=['Private feature branch needs main','Long-lived shared release branch','Private branch with a linear-history policy','Branch Sam and Ada both push to'];
const sharedCases=['Local-only commit','Private PR commit nobody uses','Commit on origin/main','Commit Sam built on','Unpushed follow-up','Commit in a shared release'];
const overview=['Moved to a newer base','Fewer story commits','New IDs','Only Ada’s private commits'];
const specs=[
 ['Compare the old and new rails, then choose which commits Ada can rewrite.',s=>s.compared,'Does replay create new commit IDs?','Yes. The replayed commits have new IDs.','No. File content is all Git hashes.'],
 ['Rebase onto main, keep Ada’s incoming limit, stage it, and continue. Verify abort in a second trial.',s=>goodConflict(s)&&s.abortVerified,'Which side is theirs during rebase?','The commit being replayed.','Main and the replayed commits so far.'],
 ['Choose and run merge or rebase for each team scenario.',s=>s.round===4,'Which operation keeps the original commit IDs?','Merge.','Rebase.'],
 ['Create three story commits. Keep main’s docs, retain the search work, and drop the debug commit.',s=>tidy(s)&&goodConflict(s),'Which action combines both commit messages?','Squash.','Fixup.'],
 ['Classify the six commits, then rewrite only the private suffix.',s=>s.classified&&s.privateEdited,'What makes a commit shared?','Another person relies on it.','It has a short ID.'],
 ['Recover from a stale lease, keep Sam’s review patch, publish safely, then recover the old tip.',s=>s.stale&&s.pushed&&!s.lost&&s.recovered,'What does a lease compare?','The expected remote tip and the actual remote tip.','The names of the local and remote branches.'],
 ['Rebase six commits into three story commits, pass tests, and keep Sam’s review patch when publishing.',s=>s.storyReady&&s.pushed&&s.tested&&s.stale&&!s.lost,'When is rewriting appropriate?','When nobody else relies on the commits.','Whenever the branch is named main.'],
];
export const rebaseTasks=specs.map(([hint,goal,question,right,wrong],i)=>({
 kind:'rebase-'+i,start:()=>({...rebaseStart(i),round:0}),hint,goal,success:'History exercise verified.',
 check:{question,options:i%2?[wrong,right]:[right,wrong],answer:i%2},
}));
const cmd=text=>button(text,text);
function editor(s){
 return form('todo',`<p>Alt+↑ / Alt+↓ move a row. On an action menu, p/r/e/s/f/d select a verb.</p>
 <ol class="rebase-todo">${s.editor.rows.map((row,i)=>`<li data-rebase-row="${i}">
 <strong>${esc(row.commit.id)} · ${esc(row.commit.message)}</strong>
 <label>Action for ${esc(row.commit.message)} <select data-rebase-verb name="action${i}">${verbs.map(v=>`<option${v===row.action?' selected':''}>${v}</option>`).join('')}</select></label>
 <label>Message for ${esc(row.commit.message)} <input name="message${i}" maxlength="120" value="${esc(row.message)}"></label>
 ${button('Move up','move '+i+' -1')}${button('Move down','move '+i+' 1')}
 </li>`).join('')}</ol>`,'Apply todo');
}
export function rebaseControls(s){
 const i=s.exercise;
 if(s.editor)return editor(s);
 if(s.pending){
  if(s.pending.edit)return cmd('git commit --amend')+cmd('git rebase --continue')+cmd('git rebase --abort');
  return form('resolution',`<label>Resolve search.js <textarea name="text" rows="7" spellcheck="false">${esc(s.pending.tree['search.js'])}</textarea></label>
   <small>Ours is the onto-side. Theirs is Ada’s replayed commit.</small>`,'Save resolution')+
   button('Accept ours','accept ours')+button('Accept theirs','accept theirs')+
   cmd('git add search.js')+cmd('git status')+cmd('git rebase --continue')+cmd('git rebase --skip')+cmd('git rebase --abort');
 }
 if(i===0)return form('overview',overview.map((item,j)=>choice('case'+j,j===3?'Safe to rewrite':'Difference '+(j+1),j===3?[item,'Sam’s shared commits']:['Moved to a newer base','Fewer story commits','New IDs','Deleted main'])).join(''),'Check comparison');
 if(i===2&&s.round<4)return form('compare',choice('method',scenarios[s.round],['Merge','Rebase'])+
  choice('reason','Reason',['Preserve shared IDs','Rewrite private history']),'Run selected operation');
 if(i===4&&!s.classified)return form('shared',sharedCases.map((item,j)=>choice('case'+j,item,['Safe','Unsafe'])).join(''),'Check sharing');
 if(i===4)return cmd('git rebase -i main')+cmd('git rebase -i HEAD~2')+cmd('git log --oneline --graph');
 if(i===1)return cmd('git rebase main')+(goodConflict(s)&&!s.abortVerified?button('Open abort trial','abort trial'):'')+cmd('git reflog');
 if(i===3)return cmd('git rebase -i main')+cmd('git log --oneline --graph');
 if(i>=5)return (i===6?cmd('git rebase -i main'):cmd('git rebase main'))+cmd('git push')+cmd('git push --force')+
  cmd('git push --force-with-lease')+cmd('git fetch origin')+button('Inspect and apply Sam’s patch','integrate reviewed changes')+
  button('Run tests','run tests')+cmd('git reflog')+(i===5?cmd('git reset --hard ORIG_HEAD'):'');
 return cmd('git log --oneline --graph');
}
export function rebaseFormRows(s,fields){
 return s.editor.rows.map((row,i)=>({...row,action:verbs.includes(fields['action'+i])?fields['action'+i]:row.action,
  message:fields['message'+i]?.trim()||row.message}));
}
export function exerciseRebase(s,id,data){
 const reply=(state,message,ok=true)=>({state,ok,output:[message],command:''});
 const fail=message=>reply(s,message,false);
 if(id==='overview')return overview.every((x,i)=>data['case'+i]===x)?reply({...s,compared:true},'Base, count and IDs verified.'):fail('Compare the two rails and check who uses each commit.');
 if(id==='shared')return ['Safe','Safe','Unsafe','Unsafe','Safe','Unsafe'].every((x,i)=>data['case'+i]===x)?reply({...s,classified:true},'Rewriting is limited to private commits.'):fail('Protect anything Sam or a shared branch relies on.');
 if(id==='compare'){
  const shared=s.round%2===1;
  if(data.method!==(shared?'Merge':'Rebase')||data.reason!==(shared?'Preserve shared IDs':'Rewrite private history'))return fail('Check whether the original IDs need to stay reachable.');
  const result=rebaseRun({...rebaseStart(2),round:s.round},shared?'git merge main':'git rebase main');
  const resolved=result.state.pending?exerciseRebase(result.state,'auto-resolve'):result;
  const graph=rebaseRun(resolved.state,'git log --oneline --graph').output;
  return {...resolved,state:{...resolved.state,round:s.round+1},output:[...resolved.output,...graph]};
 }
 if(id==='auto-resolve'){
  const accepted=rebaseRun(s,'git restore --theirs search.js').state;
  return rebaseRun(rebaseRun(accepted,'git add search.js').state,'git rebase --continue');
 }
 if(id==='resolution')return rebaseRun(s,'edit search.js',{text:data.text});
 if(id==='todo'){
  const result=rebaseRun(s,'apply todo',{rows:rebaseFormRows(s,data)});
  return iHaveStory(result.state)?{...result,state:{...result.state,storyReady:true}}:result;
 }
 if(id==='move'){
  const {index,delta,fields}=data;
  const rows=rebaseFormRows(s,fields);
  if(!rows[index]||!rows[index+delta])return fail('That row is already at the end of the list.');
  [rows[index],rows[index+delta]]=[rows[index+delta],rows[index]];
  return reply({...s,editor:{...s.editor,rows}},'Moved to position '+(index+delta+1)+'.');
 }
 const command=data;
 if(command==='abort trial'){
  const paused=rebaseRun(rebaseStart(1),'git rebase main').state;
  return reply({...s,pending:paused.pending,trial:true},'Trial conflict. Abort to restore the original snapshot.');
 }
 if(command==='git rebase --abort'&&s.trial){
  const trial=rebaseRun(s,command);
  const restored=trial.state.commits.every((c,i)=>c.id===s.pending.before.commits[i]?.id);
  return reply({...s,pending:null,trial:false,abortVerified:restored},'Abort restored the trial branch.');
 }
 if(command.startsWith('accept ')&&s.pending){
  const text=s.pending.tree['search.js'];
  return rebaseRun(s,'edit search.js',{text:replaceMergeBlock(text,0,command.slice(7))});
 }
 const result=rebaseRun(s,command);
 if(iHaveStory(result.state))return {...result,state:{...result.state,storyReady:true}};
 return result;
}
const iHaveStory=s=>s.exercise===6&&tidy(s)&&goodConflict(s)&&!hasMarkers(s.commits.at(-1).tree['search.js']);
