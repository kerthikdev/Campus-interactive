import { syncStart,syncRun,counts,head,ancestry,adaCommit,samPush,validBranch,url } from '../sim/remote-sim.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const inSync=s=>!!s.branch&&s.local[s.branch]===s.server[s.branch]&&s.local[s.branch]===s.mirror[s.branch];
const shared=s=>ancestry(s,s.server.main).filter(id=>s.objects[id].author==='Sam').length;
const specs=[
 ['overview','Make Ada and Sam each save a change. Fetch, then explain the two counts.',s=>counts(s).ahead===1&&counts(s).behind===1&&s.explained,
  'Does GitHub update the laptop by itself?','No. Fetch or pull checks the remote.','Yes. Every push edits the desk.'],
 ['origin','Add origin, try adding it again, repair the address, then inspect it.',s=>s.remoteUrl===url&&s.duplicate&&s.typo&&s.inspected,
  'What is origin?','A nickname for a remote.','A copy of the working folder.'],
 ['push','Try plain push on search. Then publish search with an upstream.',s=>s.noUpstream&&s.server.search===s.local.search&&s.upstream.search,
  'What does -u remember?','Which remote branch this branch tracks.','The last commit message.'],
 ['fetch','Predict what each command moves. Run all three rounds.',s=>s.round===3&&s.correct>=2,
  'Which command inspects Sam’s work without changing your files?','git fetch','git pull'],
 ['rebase','Replay Ada’s commit onto Sam’s changes, then push.',s=>inSync(s)&&head(s)!==s.first&&shared(s)===2,
  'Why did the replayed commit get a new ID?','It records a different parent commit.','GitHub renamed the branch.'],
 ['reject','Observe the rejected push. Integrate Sam’s changes, then publish both authors’ work.',s=>s.rejected&&!s.forced&&inSync(s)&&shared(s)===2&&s.objects[head(s)].author==='Ada',
  'What should Ada do after fetch first?','Fetch and integrate Sam’s work, then push.','Overwrite Sam’s branch.'],
 ['sync-recap','Make a local commit, respond to three Sam pushes, and finish in sync.',s=>s.sam===3&&shared(s)===3&&s.localWork&&!s.forced&&inSync(s),
  'What should you check before starting work?','Fetch and check whether the branches diverged.','Force push to clean up.'],
 ['branch-overview','Compare unfinished work on main and on a separate branch. Open the app in both modes.',s=>s.compared.main&&s.compared.search,
  'Why build unfinished work on a branch?','Main keeps its working version.','Branches commit remotely by default.'],
 ['pointer','Create search and docs. Predict which pointer moves, then commit.',s=>s.local.search===s.first&&s.local.docs===s.first&&s.local.main!==s.first&&s.prediction==='main',
  'Does creating a branch copy the files?','No. It adds a pointer to a commit.','Yes. It creates a duplicate project.'],
 ['head','Commit on search, detach, return, then save and rescue a detached commit.',s=>s.searchCommit&&s.returned&&s.local.rescue===s.detachedCommit&&s.branch==='rescue',
  'What keeps a detached commit easy to find?','Create a branch name pointing to it.','Leave the terminal open.'],
 ['switch','Create fix/login from origin/main. Observe the blocked switch, commit the edit, switch, then return.',s=>s.blocked&&s.visitedSearch&&s.branch==='fix/login'&&s.local['fix/login']!==s.first,
  'What does switch -c add to branch creation?','It also switches HEAD to the new branch.','It uploads the branch.'],
 ['delete','Delete merged docs and old locally. Delete old remotely, prune stale refs, and keep search.',s=>!s.local.docs&&!s.local.old&&!s.server.old&&!s.mirror.stale&&s.local.search===s.originalSearch&&s.branch==='main',
  'What happens to commits reachable from another branch?','They remain available through that branch.','They are immediately deleted.'],
 ['naming','Name six branches. Aim for clear lowercase type/name labels, then rename one.',s=>s.names.length===6&&s.names.reduce((n,x)=>n+x.score,0)>=480&&s.renamed,
  'Which name describes issue 42 clearly?','fix/42-empty-email','my branch'],
 ['branch-recap','Create feature/search-filter, commit twice, push with upstream, and delete old locally and remotely.',s=>s.branch==='feature/search-filter'&&s.server[s.branch]===head(s)&&s.upstream[s.branch]&&ancestry(s,head(s)).length===3&&!s.local.old&&!s.server.old,
  'What comes after the feature is reviewed?','Merge before deleting the finished branch.','Delete main first.'],
];
export const predictionCommands=['git fetch','git pull','git fetch'];
const predictAnswers=['mirror','all','mirror'];
export const namingPrompts=['Add a search box','Fix login crash','Document installation','Fix issue 42','Add search filters','Document Git setup'];
const start=kind=>{
 const fixtures={pointer:'pointer','branch-overview':'pointer',naming:'pointer'};
 const s=syncStart(fixtures[kind]??kind);
 return {...s,kind,first:head(s),originalSearch:s.local.search,round:0,correct:0,compared:{},names:[]};
};
export const syncTasks=specs.map(([kind,hint,goal,question,answer,wrong],i)=>({
 kind:'sync-'+kind,start:()=>start(kind),hint,goal:s=>!!goal(s),success:'Goal verified. The simulator confirmed the expected state.',
 check:{question,options:i%2?[wrong,answer]:[answer,wrong],answer:i%2},
}));

const cmd=(label,command)=>`<button class="btn btn--sm" type="button" data-action="sync-command" data-file="${esc(command)}">${esc(label)}</button>`;
const action=(label,id)=>`<button class="btn btn--sm" type="button" data-action="sync-${id}">${esc(label)}</button>`;
const commands=(...lines)=>lines.map(line=>cmd(line,line)).join('');
const mainTools=()=>commands('git fetch','git status','git pull','git pull --rebase','git push','git config pull.rebase true');

export function syncControls(s){
 const {ahead,behind}=counts(s);
 const tracks=Object.entries(s.local).map(([name,id])=>`<li>${name===s.branch?'HEAD → ':''}${esc(name)} <code>${id}</code> · ${esc(s.objects[id].msg)}</li>`).join('');
 const branchKinds=['branch-overview','pointer','head','switch','delete','naming','branch-recap'];
 const board=branchKinds.includes(s.kind)?`<div class="sync-board" aria-label="Rail-yard map"><strong>Rail-yard map</strong><ul>${tracks}</ul>
 <span>${s.branch?'On '+esc(s.branch):'Detached HEAD · '+head(s)}</span></div>`:
 `<div class="sync-board" aria-label="Sync scoreboard"><strong>↑ ${ahead} ahead · ↓ ${behind} behind</strong><span>${inSync(s)?'✓ In sync':s.mirror[s.branch]===head(s)?'Mirror matches · remote may have moved':'Changes to sync'}</span></div>`;
 const explain=`<label>Ahead and behind <select name="value"><option value="local">Local-only, then mirror-only commits</option><option value="remote">Remote files, then local files</option></select></label>`;
 const form=(id,fields,label)=>`<form class="sync-form" data-sync-form="${id}">${fields}<button class="btn btn--sm" type="submit">${label}</button></form>`;
 let body='';
 switch(s.kind){
 case 'overview':body=action('Ada commits','ada')+action('Sam pushes','sam')+commands('git fetch')+form('explain',explain,'Explain counts');break;
 case 'origin': body=form('add-url','<label>Remote URL <input name="value" value="'+url+'" required></label>','Add origin')+
   cmd('Set typo URL','git remote set-url origin https://github.com/ada/notes.git')+form('set-url','<label>Correct URL <input name="value" value="'+url+'" required></label>','Set origin URL')+commands('git remote -v');break;
 case 'push': body=commands('git push','git push -u origin search');break;
 case 'fetch':body=s.round===3?`<p>${s.correct} of 3 predictions correct.</p>`:form('predict',`<label>Round ${s.round+1} · ${predictionCommands[s.round]}
 <select name="value"><option value="mirror">Mirror shelf only</option><option value="all">Mirror, main, and desk</option></select></label>`,'Run and check');break;
 case 'rebase':body=mainTools();break;
 case 'reject':body=mainTools()+action('Preview force push','force')+(s.confirmForce?'<p>A force push would drop Sam’s commits from the remote branch.</p>'+action('Simulate overwrite','confirm-force')+action('Cancel','cancel-force'):'')+
 (s.forced?'<p>Sam’s remote work was overwritten. Restart the challenge to preserve it.</p>':'');break;
 case 'sync-recap': body=action('Ada commits','ada')+(s.sam<3?action('Sam pushes · '+(s.sam+1)+' of 3','sam'):'')+mainTools();break;
 case 'branch-overview':body=action('Work on main','on-main')+action('Work on a branch','on-search')+action('Save unfinished search','unfinished')+action('Users open the app','users');break;
 case 'pointer':body=commands('git branch search','git branch docs','git branch -v')+form('pointer',`<label>Which flag moves? <select name="value">
 <option value="search">search</option><option value="main">main</option><option value="docs">docs</option></select></label>`,'Predict')+cmd('Commit notes','git commit -m "Update notes"');break;
 case 'head': body=commands('git switch search','git switch --detach 4c1d2e7','git switch -')+cmd('Save a photo','git commit -m "Save search notes"')+
  (s.detachedCommit?cmd('Create rescue branch','git switch -c rescue '+s.detachedCommit):'');break;
 case 'switch':body=commands('git switch -c fix/login origin/main','git switch search','git switch -')+cmd('Commit the login edit','git commit -m "Fix login"');break;
 case 'delete':body=commands('git branch -d main','git branch -d docs','git branch -d old','git branch -d search','git push origin --delete old','git fetch --prune');break;
 case 'naming':body=s.names.length<6?form('name',`<label>${namingPrompts[s.names.length]} <input required name="value" autocomplete="off" placeholder="type/short-description"></label>`,'Check name'):
  form('rename',`<label>Rename ${esc(s.names[0].name)} <input required name="value" autocomplete="off"></label>`,'Rename branch')+
  `<p>Average naming score: ${Math.round(s.names.reduce((n,x)=>n+x.score,0)/6)}%.</p>`;break;
 case 'branch-recap':body=commands('git switch -c feature/search-filter','git push -u origin feature/search-filter','git switch main','git switch feature/search-filter','git branch -d old','git push origin --delete old')+
  cmd('Save filter logic','git commit -m "Add filter logic"')+cmd('Save filter tests','git commit -m "Test search filters"');break;
 }
 return board+body+'<small>Offline example. Commit controls save the demo edit directly. Output can vary by Git version.</small>';
}

const reply=(state,output,text='',ok=true)=>({state,output,text,ok});
export function syncAction(s,id,value){
 if(id==='ada')return reply({...adaCommit(s),localWork:true},['[main] Ada adds a photo.']);
 if(id==='sam')return s.kind==='sync-recap'&&s.sam>=3?reply(s,[]):reply(samPush(s),['# Sam published a photo. Your mirror has not changed.']);
 if(id==='force'||id==='cancel-force')return reply({...s,confirmForce:id==='force'},[]);
 if(id==='confirm-force')return s.confirmForce?syncAction(s,'force-run',typeof s.confirmForce==='string'?s.confirmForce:'git push --force'):reply(s,[]);
 if(id==='explain')return reply({...s,explained:value==='local'},[],value==='local'?'Correct: compare local history with the last fetched history.':'Check what the mirror records.');
 if(id==='pointer')return reply({...s,prediction:value},[], 'Prediction saved.');
 if(id==='predict'){
  const command=predictionCommands[s.round];
  if(!command)return reply(s,[]);
  const outcome=syncRun(s,command), good=value===predictAnswers[s.round];
  const fresh=s.round<2?syncStart('fetch'):outcome.state;
  return reply({...s,...fresh,kind:'fetch',round:s.round+1,correct:s.correct+Number(good)},['$ '+command,...outcome.output],good?'Correct.':'Fetch moves the mirror. Pull also integrates into main and updates files.');
 }
 if(id==='on-main'||id==='on-search'){
  const fresh=syncStart('pointer'),search=id==='on-search';
  return reply({...s,...fresh,kind:s.kind,branch:search?'search':'main',local:search?{...fresh.local,search:fresh.local.main}:fresh.local,compared:s.compared,unfinished:false},[]);
 }
 if(id==='unfinished')return reply({...adaCommit({...s,desk:{...s.desk,'search.js':'// unfinished search\n'}},'Draft search'),unfinished:true},[]);
 if(id==='users'){
  if(!s.unfinished)return reply(s,[],'Save the unfinished change first.',false);
  return reply({...s,compared:{...s.compared,[s.branch]:true}},[s.branch==='main'?'# Users on main see unfinished search.':'# Main still serves the original search.']);
 }
 if(['name','rename'].includes(id)){
  if(!validBranch(value))return reply(s,[`fatal: '${value}' is not a valid branch name`],'Try another name.',false);
  if(id==='rename'&&s.names.length!==6)return reply(s,[]);
  const result=syncRun(s,id==='name'?'git branch '+value:'git branch -m '+s.names[0].name+' '+value);
  if(!result.ok)return reply(s,result.output,'Choose a distinct name.',false);
  const score=/^(feature|fix|docs)\/[a-z0-9]+(?:-[a-z0-9]+)+$/.test(value)?100:60;
  return reply({...result.state,...(id==='name'?{names:[...s.names,{name:value,score}]}:{renamed:true})},result.output,
   id==='name'?`Valid Git name. Convention score: ${score}%.`:'Branch renamed.');
 }
 if(['add-url','set-url'].includes(id)){
  if(!/^https:\/\/github\.com\/ada\/[\w.-]+\.git$/.test(value))return reply(s,[],'Use the fictional HTTPS repository address shown here.',false);
  value='git remote '+(id==='add-url'?'add':'set-url')+' origin '+value;
 }
 if(id!=='command'&&!['add-url','set-url','force-run'].includes(id))return reply(s,[]);
 if(/\bpush\b.*(?:--force|-f)\b/.test(value)&&id!=='force-run')return reply({...s,confirmForce:value},[],'Confirm the simulated overwrite or cancel.');
 const result=syncRun(s,value), next={...result.state,confirmForce:false};
 if(result.output.some(line=>line.includes('already exists')))next.duplicate=true;
 if(value==='git remote -v')next.inspected=true;
 if(next.remoteUrl!==url&&next.remoteUrl)next.typo=true;
 if(result.output.some(line=>line.includes('has no upstream')))next.noUpstream=true;
 if(result.output.some(line=>line.includes('[rejected]')))next.rejected=true;
 if(result.output.includes('Aborting'))next.blocked=true;
 if(result.ok&&value==='git switch search')next.visitedSearch=true;
 if(result.ok&&value==='git switch -'&&s.branch===null)next.returned=true;
 if(result.ok&&value.startsWith('git commit')){
  if(!next.branch)next.detachedCommit=head(next);
  if(next.branch==='search')next.searchCommit=head(next);
 }
 return reply(next,['$ '+value,...result.output],result.ok?'':'Check the terminal and keep both histories intact.',result.ok);
}
