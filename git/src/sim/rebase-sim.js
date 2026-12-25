import { hasMarkers, mergeText } from './merge-sim.js';

export const branch='feature/search';
const base={id:'4c1d2e7',message:'Start notes-app',parent:null,tree:{'search.js':'const limit = 5;\n'}};
const make=(parent,message,tree,salt='')=>{
 let hash=2166136261;
 for(const char of JSON.stringify([parent.id,message,tree,salt]))hash=Math.imul(hash^char.charCodeAt(0),16777619);
 return {id:(hash>>>0).toString(16).padStart(8,'0').slice(0,7),parent:parent.id,message,tree};
};
const add=(parent,message,edits)=>make(parent,message,{...parent.tree,...edits});
const main1=add(base,'Document notes',{'README.md':'# Notes app\n'});
const main2=add(main1,'Set default search limit',{'search.js':'const limit = 10;\n'});
const main=add(main2,'Document search limits',{'README.md':'# Notes app\nSearch limits are configurable.\n'});
const original=(count=4)=>{
 const commits=[];
 const addNext=(message,edits)=>commits.push(add(commits.at(-1)??base,message,edits));
 addNext('wip',{'search-box.js':'const placeholder = "Search";\n'});
 addNext('Add search box',{'search-box.js':'export const placeholder = "Search";\n'});
 if(count!==5)addNext('fix typo',{'search-box.js':'export const placeholder = "Find notes";\n'});
 addNext('Add search results list',{'search.js':'const limit = 8;\n','results.js':'export const results = [];\n'});
 if(count>=5)addNext('debug',{'debug.js':'console.log("debug");\n'});
 if(count>=5)addNext('Add search tests',{'search.test.js':'// Search regression test\n'});
 return commits;
};
const privateStories=['Add search box','Show matching notes','Add search tests'];
export const storyMessages=privateStories;
const tip=s=>s.commits.at(-1)??s.onto;
export function rebaseStart(exercise=0){
 const commits=original(exercise===3?5:exercise===6?6:4);
 const remoteBase=commits.at(-1);
 const sam=add(remoteBase,'Sam reviews search',{'review.md':'Regression reviewed by Sam\n'});
 const target=exercise===2?main1:main;
 return {exercise,base,main:target,onto:base,commits,remoteBase,remote:exercise>=5?sam:remoteBase,tracking:remoteBase,sam,
  shared:exercise===4,pending:null,editor:null,reflog:[],status:'Ready',tested:false};
}

export function rebaseMetrics(s){
 const clean=s.commits.filter(c=>!['wip','fix typo','debug'].includes(c.message)).length;
 return {base:s.onto.id===s.main.id?'On latest main':'Behind main',story:clean+' / '+s.commits.length+' story commits',
  status:s.status};
}
export const todoHelp=[
 '# p, pick <commit> = use commit',
 '# r, reword <commit> = use commit, but edit the commit message',
 '# e, edit <commit> = use commit, but stop for amending',
 '# s, squash <commit> = use commit, but meld into previous commit',
 '# f, fixup <commit> = like squash but keep the previous message',
 '# d, drop <commit> = remove commit',
 '# Commands run from top to bottom.',
];
export const todoRows=s=>s.commits.map(commit=>({commit,action:'pick',message:commit.message}));
const snapshot=s=>({onto:s.onto,commits:s.commits,status:s.status,merged:s.merged});
function replay(s,queue,onto,done=[],before=snapshot(s)){
 const reflog=[...s.reflog];
 for(const [i,row] of queue.entries()){
  if(row.action==='drop')continue;
  const parents=done.at(-1)??onto;
  const old=s.commits.find(c=>c.id===row.commit.parent)??s.onto;
  const tree={...parents.tree};
  let conflict=false;
  for(const name of new Set([...Object.keys(old.tree),...Object.keys(row.commit.tree)])){
   const initial=old.tree[name], theirs=row.commit.tree[name], ours=tree[name];
   if(initial===theirs)continue;
   if(ours===initial||ours===theirs){
    if(theirs===undefined)delete tree[name];
    else tree[name]=theirs;
   }else{
    const result=mergeText(initial,ours,theirs,row.commit.id+' ('+row.commit.message+')',false);
    tree[name]=result.text;
    conflict||=result.conflict;
   }
  }
  if(conflict){
   const id=row.commit.id;
   return {state:{...s,status:'Rebase paused',editor:null,reflog,pending:{row,queue:queue.slice(i+1),onto,done,before,tree,staged:false}},
    ok:false,output:['Auto-merging search.js','CONFLICT (content): Merge conflict in search.js',
     'error: could not apply '+id+'... '+row.commit.message,'hint: Resolve all conflicts manually, mark them as resolved with',
     'hint: "git add/rm <conflicted_files>", then run "git rebase --continue".','hint: You can instead skip this commit: run "git rebase --skip".',
     'hint: To abort and get back to the state before "git rebase", run "git rebase --abort".',
     'Could not apply '+id+'... '+row.commit.message]};
  }
  const folded=['squash','fixup'].includes(row.action);
  const predecessor=folded?(done.at(-2)??onto):parents;
  const message=row.action==='fixup'?parents.message:row.action==='squash'?(row.message!==row.commit.message?row.message:parents.message+'\n\n'+row.commit.message):row.action==='reword'?row.message:row.commit.message;
  const commit=make(predecessor,message,tree,'replay:'+row.commit.id);
  done=folded?[...done.slice(0,-1),commit]:[...done,commit];
  reflog.push({id:commit.id,event:'rebase (pick): '+commit.message.replaceAll('\n',' ')});
  if(row.action==='edit')return {ok:true,output:['Stopped at '+row.commit.id+'...  '+row.commit.message,
   'You can amend the commit now, with','  git commit --amend','Once you are satisfied, run git rebase --continue.'],
   state:{...s,editor:null,reflog,status:'Rebase paused',pending:{row,queue:queue.slice(i+1),onto,done,before,tree,staged:true,edit:true}}};
 }
 return {ok:true,output:['Successfully rebased and updated refs/heads/'+branch+'.'],
  state:{...s,commits:done,onto,editor:null,pending:null,before,merged:false,tested:false,status:'Linear history',
   reflog:[...reflog,{id:(done.at(-1)??onto).id,event:'rebase (finish): returning to refs/heads/'+branch}]}};
}

export function rebaseRun(s,command,fields={}){
 const send=(output=[],state=s,ok=true)=>({output,state,ok,command});
 const fail=(...output)=>send(output,s,false);
 const begin=(queue,onto)=>replay({...s,reflog:[...s.reflog,{id:tip(s).id,event:'before rebase'},{id:onto.id,event:'rebase (start): checkout '+onto.id}]},queue,onto);
 const p=s.pending;
 if(command==='git status')return send(p?['interactive rebase in progress; onto '+p.onto.id,...(p.staged?['All conflicts fixed.']:['Unmerged paths:','  both modified:   search.js'])]:['On branch '+branch]);
 if(command==='git rebase --abort')return p?send([],{...s,...p.before,pending:null,aborted:true}):fail('fatal: No rebase in progress?');
 if(command==='git rebase --skip'||command==='git rebase --continue'){
  if(!p)return fail('fatal: No rebase in progress?');
  const skip=command.endsWith('--skip');
  if(!skip&&!p.staged)return fail('Resolve all conflicts and mark them resolved with git add first.');
  const commit=make(p.done.at(-1)??p.onto,p.row.message,p.tree,'resolved:'+p.row.commit.id);
  const event=skip?'rebase (skip): '+p.row.commit.message:'rebase (continue): '+p.row.message;
  const next={...s,reflog:[...s.reflog,{id:skip||p.edit?(p.done.at(-1)??p.onto).id:commit.id,event}]};
  return replay(next,p.queue,p.onto,skip||p.edit?p.done:[...p.done,commit],p.before);
 }
 if(command==='git add search.js'&&p)return send([],{...s,pending:{...p,staged:true}});
 if(command==='git commit --amend'&&p?.edit){
  const last=p.done.at(-1);
  return send(['['+branch+'] '+(fields.message||last.message)],{...s,pending:{...p,done:[...p.done.slice(0,-1),make(p.done.at(-2)??p.onto,fields.message||last.message,p.tree,'amend:'+last.id)]}});
 }
 if(command==='git restore --ours search.js'||command==='git restore --theirs search.js'){
  if(!p||p.edit)return fail('No unresolved search.js.');
  const text=command.includes('--ours')?(p.done.at(-1)??p.onto).tree['search.js']:p.row.commit.tree['search.js'];
  return send([],{...s,pending:{...p,tree:{...p.tree,'search.js':text},staged:false}});
 }
 if(command==='edit search.js'&&p)return send([],{...s,pending:{...p,tree:{...p.tree,'search.js':fields.text},staged:false}});
 if(command==='git reflog')return send([...s.reflog].reverse().map((entry,i)=>entry.id+' HEAD@{'+i+'}: '+entry.event));
 if(command==='git reset --hard ORIG_HEAD'&&s.before)return send(['HEAD is now at '+(s.before.commits.at(-1)??s.before.onto).id],
  {...s,...s.before,recovered:true,pending:null});
 if(command==='git log --oneline --graph'){
  const rows=[...s.commits].reverse().map(c=>'* '+c.id+' '+c.message.split('\n')[0]);
  if(s.merged)rows.splice(1,0,'|\\','| * '+s.main.id+' '+s.main.message,'|/');
  return send([...rows,'* '+s.onto.id+' '+s.onto.message]);
 }
 if(p)return fail('Finish or abort the in-progress rebase first.');
 if(command==='git fetch origin')return send(['From local simulated origin','   '+s.tracking.id+'..'+s.remote.id+'  '+branch+' -> origin/'+branch],{...s,tracking:s.remote});
 if(command==='integrate reviewed changes'){
  if(s.tracking.id!==s.sam.id)return fail('Fetch and inspect Sam’s commit first.');
  if(s.onto.id!==s.main.id)return fail('Rebase the branch onto main first.');
  if(s.commits.some(c=>c.source===s.sam.id))return send(['Review fix already included.']);
  return send(['Applied Sam’s review change.'],{...s,commits:[...s.commits,{...add(tip(s),s.sam.message,{'review.md':s.sam.tree['review.md']}),source:s.sam.id}],tested:false});
 }
 if(command==='run tests')return send([hasMarkers(tip(s).tree['search.js'])?'FAIL: leftover conflict marker':'✓ Demo tests passed'],{...s,tested:!hasMarkers(tip(s).tree['search.js'])});
 if(command.startsWith('git push')){
  const words=command.split(/\s+/).slice(2);
  if(words.some(word=>!['origin',branch,'--force','--force-with-lease','--force-if-includes'].includes(word)&&
    !/^--force-with-lease=feature\/search:[a-f0-9]+$/.test(word)))return fail('Use origin and feature/search for this exercise.');
  const lease=command.includes('--force-with-lease'),force=words.includes('--force');
  if(s.remote.id===tip(s).id)return send(['Everything up-to-date']);
  const expected=command.match(/--force-with-lease=feature\/search:([a-f0-9]+)/)?.[1]??s.tracking.id;
  if(!force&&lease&&expected!==s.remote.id)return send([' ! [rejected]        '+branch+' -> '+branch+' (stale info)','error: failed to push some refs to simulated origin'],{...s,stale:true,status:'Lease rejected'},false);
  if(!lease&&!force&&!s.commits.some(c=>c.id===s.remote.id))return fail(' ! [rejected]        '+branch+' -> '+branch+' (non-fast-forward)','hint: Updates were rejected because the remote branch contains work you do not have.');
  if(s.shared)return fail('Shared history is protected in this exercise.');
  if(!force&&lease&&words.includes('--force-if-includes')&&!words.some(word=>word.startsWith('--force-with-lease='))&&
    s.remote.id===s.sam.id&&!s.commits.some(c=>c.source===s.sam.id))
   return fail(' ! [rejected]        '+branch+' -> '+branch+' (remote ref updated since checkout)');
  const lost=(s.remote.id===s.sam.id||s.remote.source===s.sam.id)&&!s.commits.some(c=>c.source===s.sam.id);
  return send([' + '+s.remote.id+'...'+tip(s).id+' '+branch+' -> '+branch+' (forced update)'],{...s,remote:tip(s),tracking:tip(s),lost:s.lost||lost,pushed:lease,status:lost?'Review work lost':'Published'});
 }
 if(command==='git merge main'){
  const current=tip(s), tree={...current.tree};
  for(const name of Object.keys(s.main.tree)){
   const initial=s.base.tree[name],ours=tree[name],theirs=s.main.tree[name];
   if(initial===theirs||ours===theirs)continue;
   if(ours!==initial)return fail('This comparison expects separate edits. Resolve conflicting changes before merging.');
   tree[name]=theirs;
  }
  const joined={...make(current,'Merge main',tree,s.main.id),parents:[current.id,s.main.id]};
  return send(["Merge made by the 'ort' strategy."],{...s,merged:true,status:'Two parents',commits:[...s.commits,joined]});
 }
 if(command==='git rebase main'||command==='git rebase origin/main'||command==='git pull --rebase'){
  if(s.shared)return fail('Shared history is protected in this exercise.');
  if(s.onto.id===s.main.id)return send(['Current branch '+branch+' is up to date.']);
  return begin(todoRows(s),s.main);
 }
 if(command.startsWith('git commit --fixup=')){
  if(s.shared)return fail('Shared history is protected in this exercise.');
  const id=command.slice('git commit --fixup='.length);
  const target=s.commits.find(commit=>commit.id===id);
  if(!target)return fail('fatal: could not look up commit '+id);
  const current=tip(s),message='fixup! '+target.message;
  const fix=add(current,message,{'search.test.js':'// Follow-up test for '+target.message+'\n'});
  return send(['['+branch+' '+fix.id+'] '+message],{...s,commits:[...s.commits,fix]});
 }
 if(command.startsWith('git rebase -i')){
  if(s.shared&&command!=='git rebase -i HEAD~2')return fail('Choose only the private suffix. Shared commits are fenced.');
  const all=todoRows(s);
  if(command.includes('--autosquash')){
   for(const row of [...all].filter(row=>row.message.startsWith('fixup! '))){
    const target=all.find(candidate=>candidate.message===row.message.slice(7));
    if(!target)continue;
    all.splice(all.indexOf(row),1);
    all.splice(all.indexOf(target)+1,0,{...row,action:'fixup'});
   }
  }
  const suffix=s.shared?all.slice(-2):all;
  const editor={rows:suffix,onto:s.shared?s.commits.at(-3):command.includes('HEAD~')?s.onto:s.main,privateSuffix:s.shared?all.slice(0,-2).map(r=>r.commit):[]};
  return send([...suffix.map(r=>r.action+' '+r.commit.id+' '+r.message),'',...todoHelp],{...s,editor});
 }
 if(command==='apply todo'&&s.editor){
  const rows=fields.rows??s.editor.rows,active=rows.filter(r=>r.action!=='drop');
  if(!active.length)return fail('Nothing to do');
  if(['fixup','squash'].includes(active[0].action))return fail('Cannot combine a commit without a previous commit.');
  const {onto,privateSuffix}=s.editor;
  if(privateSuffix.length){
   const result=begin(rows,onto);
   if(result.ok&&!result.state.pending)return {...result,state:{...result.state,onto:s.onto,commits:[...privateSuffix,...result.state.commits],privateEdited:true}};
   return result;
  }
  return begin(rows,onto);
 }
 return fail('Choose a command shown in this offline exercise.');
}
