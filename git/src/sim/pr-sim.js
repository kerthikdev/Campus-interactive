import { mergeStart } from './merge-sim.js';

export const mergeMethods={
 merge:'Create a merge commit',
 squash:'Squash and merge',
 rebase:'Rebase and merge',
};
export const reviewLines=[
 {id:'context',file:'search.js',number:6,text:'export function searchByTitle(notes, title) {'},
 {id:'empty',file:'search.js',number:8,text:'if (title) {',issue:'Treat whitespace-only searches as empty.'},
 {id:'limit',file:'search.js',number:12,text:'return matches.slice(0, limit + 1)',issue:'The exclusive end index should be limit.'},
 {id:'test',file:'search.test.js',number:4,text:'expect(results).toHaveLength(2)'},
 {id:'docs',file:'README.md',number:9,text:'Search notes by title.'},
];
const branch='feature/search';
const closing=/\b(?:close[sd]?|fix(?:es|ed)?|resolve[sd]?)\s+#(\d+)\b/gi;
const issueLinks=text=>[...new Set([...text.matchAll(closing)].map(match=>Number(match[1])))];
const hash=obj=>{
 let value=2166136261;
 for(const char of JSON.stringify(obj))value=Math.imul(value^char.charCodeAt(0),16777619);
 return (value>>>0).toString(16).padStart(8,'0').slice(0,7);
};
const commit=(message,parents,files,stamp='')=>({id:hash([message,parents,files,stamp]),message,parents,files});
const pendingChecks=()=>['Build','Lint','Test','Preview'].map((name,i)=>({
 name,required:i<3,status:i===0?'completed':i===1?'in_progress':'queued',conclusion:i===0?'success':null,
}));
export function prStart(exercise=0){
 const advanced=exercise===6;
 const git=mergeStart('ff');
 return {exercise,repo:'ada/notes-app',defaultBranch:'main',branch:advanced?'feature/sort':branch,baseId:git.local.main,
  mainId:git.local.main,localMain:git.local.main,issue:{number:advanced?15:12,title:advanced?'Sort notes by date':'Search notes by title',closed:false},
  pr:null,commits:[],files:Object.fromEntries(reviewLines.map(line=>[line.id,line.text])),fixed:false,remoteBranch:false,localBranch:true,conflict:false,dismissStale:false,methods:Object.keys(mergeMethods),
  cases:[],rail:[],requiredReviews:1};
}

export function mergeBlock(s){
 if(!s.pr||s.pr.state==='closed'||s.pr.state==='merged')return 'There is no open pull request.';
 if(s.pr.state==='draft')return 'Draft pull requests cannot be merged.';
 if(s.conflict)return 'This branch has conflicts that must be resolved';
 if(s.pr.reviews.some(r=>r.status==='Request changes'))return 'Changes requested';
 if(s.pr.reviews.filter(r=>r.status==='Approve').length<s.requiredReviews)return 'Review required';
 const required=s.pr.checks.filter(c=>c.required);
 if(required.some(c=>c.status!=='completed'))return 'Required checks are pending';
 if(required.some(c=>c.conclusion!=='success'))return 'Some checks were not successful';
 return '';
}

export function prAction(s,id,data={}){
 const good=(state,text)=>({state,text,ok:true});
 const fail=text=>({state:s,text,ok:false});
 const p=s.pr;
 const update=(fields,text,extras={})=>good({...s,...extras,pr:{...p,...fields}},text);
 const active=p&&['open','draft'].includes(p.state);
 function publish(message,{fixed=s.fixed,files=s.files}={}){
  const next=commit(message,[s.commits.at(-1)?.id??s.baseId],files);
  const commits=[...s.commits,next];
  const state={...s,remoteBranch:true,commits,fixed,files};
  if(active)state.pr={...p,commits,checks:pendingChecks(),
   reviews:s.dismissStale?p.reviews.filter(r=>r.status!=='Approve'):p.reviews};
  return state;
 }
 if(id==='push'){
  if(!s.localBranch||p?.state==='merged')return fail('Create a branch before pushing another change.');
  const message=data.message?.trim() || (s.commits.length?'Add search tests':'Add title search');
  return good(publish(message),'Pushed '+s.branch+(active?' · PR #'+p.number+' updated':' · Compare & pull request'));
 }
 if(id==='open'){
  if(active||p?.state==='merged')return fail('This branch already has a pull request.');
  if(!s.remoteBranch||data.head===data.base||!s.commits.length)return fail('There isn’t anything to compare. Push a different head branch first.');
  if(data.head!==s.branch||!['main','release'].includes(data.base))return fail('Choose the destination as base and your feature branch as compare.');
  if(!data.title?.trim())return fail('Add a summary title.');
  const body=data.body??'';
  return good({...s,pr:{number:s.issue.number===12?14:17,title:data.title.trim(),body,head:data.head,base:data.base,author:'ada',
   state:data.draft?'draft':'open',commits:s.commits,filesChanged:s.exercise===3?3:2,reviews:[],comments:[],suggestions:[],
   checks:pendingChecks(),linkedIssues:data.base===s.defaultBranch?issueLinks(body):[],mergeMethod:null}},data.draft?'Draft':'Open');
 }
 if(id==='delete-branch'){
  if(p?.state!=='merged')return fail('Finish merging before deleting this exercise branch.');
  return good({...s,remoteBranch:false},'Branch deleted on the simulated remote.');
 }
 if(id==='cleanup'){
  if(p?.state!=='merged')return fail('Merge the pull request first.');
  const tip=s.commits.at(-1).id;
  const current=s.localMain;
  if(data.command==='switch')return good({...s,onMain:true},"Switched to branch 'main'");
  if(!s.onMain)return fail('Switch to main before updating or deleting the feature branch.');
  if(data.command==='pull')return good({...s,localMain:s.mainId},current===s.mainId?'Already up to date.':'Updating '+current+'..'+s.mainId+'\nFast-forward');
  if(!s.localBranch)return fail("error: branch '"+s.branch+"' not found");
  if(data.command==='delete'&&p.mergeMethod!=='merge')return fail("error: the branch '"+s.branch+"' is not fully merged");
  if(!['delete','force'].includes(data.command))return fail('Choose a supported cleanup command.');
  if(s.localMain!==s.mainId)return fail('Update main before removing the branch.');
  if(data.command==='force'&&(p.mergeMethod==='merge'||!s.deleteRefused))return fail('First try safe deletion and confirm why it refused.');
  return good({...s,localBranch:false},"Deleted branch "+s.branch+" (was "+tip+").");
 }
 if(!active)return fail('Open a pull request first.');
 if(id==='ready'&&p.state==='draft')return update({state:'open'},'Ready for review');
 if(id==='draft'&&p.state==='open')return update({state:'draft'},'Converted to draft');
 if(id==='close')return update({state:'closed'},'Closed');
 if(id==='review'){
  if(!['Approve','Comment','Request changes'].includes(data.status))return fail('Choose a review action.');
  const actor=data.actor??'sam';
  if(actor===p.author&&data.status!=='Comment')return fail('An author can’t approve or request changes on their own pull request.');
  const reviews=p.reviews.filter(r=>r.actor!==actor||data.status==='Comment');
  return update({reviews:[...reviews,{actor,status:data.status}]},data.status);
 }
 if(id==='comment'||id==='suggest'){
  const line=reviewLines.find(row=>row.id===data.line);
  if(!line||!data.body?.trim())return fail('Choose a line and explain the issue.');
  const comments=[...p.comments,{line:line.id,body:data.body.trim(),actor:'sam'}];
  if(id==='comment')return update({comments},line.issue?'Line comment added.':'Comment added. Look at the changed lines for the regression.');
  if(!data.replacement?.trim()||data.replacement.trim()===s.files[line.id])return fail('Enter a replacement line.');
  return update({comments,suggestions:[...p.suggestions,{line:line.id,replacement:data.replacement.trim(),applied:false}]},'Add a suggestion');
 }
 if(id==='commit-suggestion'){
  const index=p.suggestions.findIndex(item=>!item.applied);
  if(index<0)return fail('Add a suggestion first.');
  const suggestion=p.suggestions[index];
  const state=publish('Apply review suggestion\n\nCo-authored-by: Sam <sam@example.com>',{files:{...s.files,[suggestion.line]:suggestion.replacement}});
  return good({...state,pr:{...state.pr,suggestions:p.suggestions.map((item,i)=>i===index?{...item,applied:true}:item)},
   emptyFixed:s.emptyFixed||suggestion.line==='empty'&&suggestion.replacement==='if (title.trim()) {'},'Commit suggestion · co-authored with Sam');
 }
 if(id==='fix')return good(publish('Fix search result limit',{fixed:true,files:{...s.files,limit:'return matches.slice(0, limit)'}}),'Pushed a fix · required checks re-run.');
 if(id==='checks'){
  const checks=p.checks.map(c=>({...c,status:'completed',conclusion:c.name==='Preview'||c.name==='Test'&&!s.fixed?'failure':'success'}));
  return update({checks},checks.some(c=>c.required&&c.conclusion==='failure')?'Some checks were not successful':'All required checks have passed');
 }
 if(id==='resolve-base')return good({...s,conflict:false},'Pushed the locally resolved branch.');
 if(id==='merge'){
  const blocker=mergeBlock(s);
  if(blocker)return fail(blocker);
  const method=data.method;
  if(!s.methods.includes(method))return fail('That merge method is disabled for this repository.');
  let rail=[];
  if(method==='merge')rail=[...p.commits,commit('Merge pull request #'+p.number+' from ada/'+p.head,[s.mainId,p.commits.at(-1).id],s.files)];
  if(method==='squash')rail=[commit(p.title+' (#'+p.number+')',[s.mainId],s.files)];
  if(method==='rebase') for(const original of p.commits)rail.push(commit(original.message,[rail.at(-1)?.id??s.mainId],original.files,'rebase:'+original.id));
  const links=[...p.linkedIssues,...(method==='squash'?[]:p.commits.flatMap(c=>issueLinks(c.message)))];
  const closed=p.base===s.defaultBranch&&links.includes(s.issue.number);
  return update({state:'merged',mergeMethod:method},'Merged · '+mergeMethods[method],{
   rail,mainId:p.base===s.defaultBranch?rail.at(-1).id:s.mainId,issue:{...s.issue,closed:s.issue.closed||closed}});
 }
 return fail('Choose an available pull request action.');
}

// Commands beginning with "pr" are labels for actions in the offline lab.
export function prLabCommand(s,command){
 const commands={
  'git push -u origin feature/search':['push'],
  'pr open':['open',{base:'main',head:s.branch,title:'Add title search',body:'What: title search\nWhy: find notes\nHow to test: search for a known title\nCloses #12'}],
  'pr review request-changes':['review',{status:'Request changes'}],
  'pr push-fix':['fix'],
  'pr checks':['checks'],
  'pr review approve':['review',{status:'Approve'}],
  'pr merge merge-commit':['merge',{method:'merge'}],
  'pr delete-branch':['delete-branch'],
  'git switch main':['cleanup',{command:'switch'}],
  'git pull':['cleanup',{command:'pull'}],
  'git branch -d feature/search':['cleanup',{command:'delete'}],
 };
 const entry=commands[command.trim()];
 if(!entry)return {state:s,output:['Use a command shown in this offline lab.'],ok:false};
 const result=prAction(s,...entry);
 return {...result,output:result.text.split('\n')};
}
