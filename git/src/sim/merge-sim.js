import { applyHunks, hunks } from './patch.js';
import { head, syncRun, syncStart } from './remote-sim.js';

const feature = 'feature/search';
const title = value => "const title = '"+value+"';\n";
const footer = '// Search settings\n';
export const resolution = {'app.js':title('My Notes App')+footer, 'README.md':'# Search notes\n', 'search.js':'export const limit = 10;\n'};
const names = (...trees) => [...new Set(trees.flatMap(Object.keys))].sort();
const markers = /^(?:<{7}|\|{7}|={7}|>{7})(?:\s|$)/m;
export const hasMarkers = text => markers.test(text ?? '');
const changed = (a,b) => names(a,b).filter(name=>a[name]!==b[name]);
const applyLocalEdits = (tree,desk,dirty) => {
 const result={...tree};
 for(const name of dirty) {
  if(Object.hasOwn(desk,name))result[name]=desk[name];
  else delete result[name];
 }
 return result;
};

export function mergeStart(kind='ff') {
 const s=syncStart('pointer'), base=head(s), root={...s.objects[base],files:{
  'app.js':title('Notes')+footer,'README.md':'# Notes app\n','search.js':'export const limit = 5;\n',
 }};
 const overlap=['conflict','all','delete'].includes(kind);
 const ourFiles={...root.files,...(overlap?{'app.js':title('Notes App')+footer}:{'README.md':'# Notes App\n'})};
 const theirFiles={...root.files,'search.js':'export const limit = 8;\n'};
 if(overlap) theirFiles['app.js']=title('My Notes')+footer;
 if(kind==='all'){
  ourFiles['README.md']='# Personal notes\n';
  theirFiles['README.md']=resolution['README.md'];
  ourFiles['search.js']=resolution['search.js'];
 }
 if(kind==='delete')delete ourFiles['app.js'];
 if(kind==='markers'){
  ourFiles['app.js']=title('Notes App')+'// Keep controls here\n'+footer+'// Sam footer\n';
  theirFiles['app.js']=title('My Notes')+'// Keep controls here\n'+footer+'// Ada footer\n';
 }
 const ours=['ff','recap'].includes(kind)?base:kind==='markers'?'65ad281':'7a1f3c0';
 const theirs=['ff','recap'].includes(kind)?'9d4e2b1':kind==='clean'?'46c8b50':kind==='all'?'19c8d23':kind==='markers'?'d623bac':kind==='delete'?'ad16b37':'b9392ec';
 if(kind==='markers')root.files['app.js']=title('Notes')+'// Keep controls here\n'+footer+'// Base footer\n';
 const objects={[base]:root,[theirs]:{id:theirs,parent:base,parents:[base],msg:'Add search',files:theirFiles,author:'Ada'}};
 if(ours!==base)objects[ours]={id:ours,parent:base,parents:[base],msg:'Fix notes title',files:ourFiles,author:'Sam'};
 const local={main:ours,[feature]:theirs};
 if(kind==='recap'){
  const filters='80ac5d2';
  objects[filters]={id:filters,parent:base,parents:[base],msg:'Tune filter limit',files:{...root.files,'search.js':'export const limit = 12;\n'},author:'Sam'};
  local['feature/filters']=filters;
 }
 return {...s,kind,mergeEnabled:true,objects,local,desk:{...objects[ours].files},join:'Not started',pending:null,diff3:false};
}

function ancestors(objects,id) {
 const result=new Set(), queue=[id];
 for(const current of queue){
  const commit=objects[current];
  if(!commit||result.has(current))continue;
  result.add(current);
  queue.push(...(commit.parents??(commit.parent?[commit.parent]:[])));
 }
 return result;
}

function conflictLines(ours,base,theirs,branch,diff3) {
 return ['<<<<<<< HEAD',...ours,...(diff3?['||||||| base',...base]:[]),'=======',...theirs,'>>>>>>> '+branch];
}

export function mergeText(base,ours,theirs,branch,diff3) {
 const source=base?.replace(/\n$/,'').split('\n')??[];
 const edits=[...hunks(base,ours).map(h=>({...h,side:'ours'})),...hunks(base,theirs).map(h=>({...h,side:'theirs'}))]
  .sort((a,b)=>a.start-b.start || b.removed.length-a.removed.length);
 const end=h=>h.start+h.removed.length;
 const result=[];
 let conflict=false;
 while(edits.length){
  const first=edits.shift(), group=[first];
  let right=end(first);
  while(edits.length&&(edits[0].start<right||edits[0].start===first.start)){
   const next=edits.shift();
   group.push(next);
   right=Math.max(right,end(next));
  }
  const old=source.slice(first.start,right);
  const text=old.length?old.join('\n')+'\n':'';
  const part=side=>applyHunks(text,group.filter(h=>h.side===side).map(h=>({...h,start:h.start-first.start})));
  const a=part('ours'),b=part('theirs');
  const lines=value=>value?value.replace(/\n$/,'').split('\n'):[];
  const disagrees=a!==text&&b!==text&&a!==b;
  conflict ||= disagrees;
  const added=disagrees?conflictLines(lines(a),old,lines(b),branch,diff3):lines(a===text?b:a);
  result.push({start:first.start,removed:old,added});
 }
 return {text:applyHunks(base,result),conflict};
}

function diffstat(a,b) {
 let plus=0,minus=0;
 const lines=names(a,b).filter(name=>a[name]!==b[name]).map(name=>{
  const changes=hunks(a[name],b[name]);
  const add=changes.reduce((n,h)=>n+h.added.length,0), del=changes.reduce((n,h)=>n+h.removed.length,0);
  plus+=add; minus+=del;
  return ' '+name+' | '+(add+del)+' '+'+'.repeat(add)+'-'.repeat(del);
 });
 if(lines.length)lines.push(' '+lines.length+' file'+(lines.length===1?'':'s')+' changed'+
  (plus?', '+plus+' insertion'+(plus===1?'':'s')+'(+)':'')+(minus?', '+minus+' deletion'+(minus===1?'':'s')+'(-)':''));
 return lines;
}

function commitMerge(s,message,join) {
 const {ours,theirs,tree}=s.pending;
 const files=Object.fromEntries(Object.entries(tree).sort(([a],[b])=>a.localeCompare(b)));
 let hash=2166136261;
 for(const char of JSON.stringify([ours,theirs,message,files]))hash=Math.imul(hash^char.charCodeAt(0),16777619);
 const id=(hash>>>0).toString(16).padStart(8,'0').slice(0,7);
 return {...s,objects:{...s.objects,[id]:{id,parent:ours,parents:[ours,theirs],files,msg:message,author:'Ada'}},
  local:{...s.local,[s.branch]:id},pending:null,join};
}

export function editMergeFile(s,name,text) {
 if(!s.pending||!Object.hasOwn(s.desk,name))return s;
 return {...s,desk:{...s.desk,[name]:text}};
}

export function mergeRun(s,command) {
 const [,verb,...args]=(command.trim().match(/"[^"]*"|'[^']*'|\S+/g)??[]).map(token=>token.replace(/^(['"])(.*)\1$/,'$2'));
 const [a,b]=args;
 const send=(output=[],state=s,ok=true)=>({output,state,ok});
 const fail=(...output)=>send(output,s,false);
 if(!command.startsWith('git '))return fail('Use a Git command in this offline exercise.');
 const current=head(s), ours=s.objects[current].files;
 const ref=name=>name==='HEAD'?current:name==='HEAD^1'?s.objects[current].parent:name==='HEAD^2'?s.objects[current].parents?.[1]:
  name?.startsWith('origin/')?s.mirror[name.slice(7)]:s.local[name]??(Object.hasOwn(s.objects,name)?name:undefined);
 const baseOf=(a,b)=>[...ancestors(s.objects,a)].find(id=>ancestors(s.objects,b).has(id));
 const pending=s.pending;
 const unresolved=Object.keys(pending?.unresolved??{});
 if(verb==='merge-base'){
  const base=baseOf(ref(a),ref(b));
  return base?send([base]):fail('fatal: Not a valid object name');
 }
 if(verb==='config'&&a==='merge.conflictStyle'&&['diff3','merge'].includes(b))return send([],{...s,diff3:b==='diff3'});
 if(verb==='status'){
  if(!pending)return syncRun(s,command);
  const staged=changed(ours,pending.tree).filter(name=>!unresolved.includes(name));
  const unstaged=changed(pending.tree,s.desk).filter(name=>!unresolved.includes(name));
  const describe=(files,before,after)=>files.map(name=>'\t'+(after[name]===undefined?'deleted:    ':before[name]===undefined?'new file:   ':'modified:   ')+name);
  return send(['On branch '+s.branch,...(unresolved.length?[
   'You have unmerged paths.','  (fix conflicts and run "git commit")','  (use "git merge --abort" to abort the merge)','',
   'Unmerged paths:','  (use "git add <file>..." to mark resolution)',...unresolved.map(n=>'\t'+pending.unresolved[n]+':   '+n),
  ]:['All conflicts fixed but you are still merging.','  (use "git commit" to conclude merge)']),
   ...(staged.length?['','Changes to be committed:',...describe(staged,ours,pending.tree)]:[]),
   ...(unstaged.length?['','Changes not staged for commit:',...describe(unstaged,pending.tree,s.desk)]:[])]);

 }
 if(verb==='merge'&&a==='--abort')return pending?send([],{...s,pending:null,desk:pending.before,join:'Aborted'}):fail('fatal: There is no merge to abort (MERGE_HEAD missing).');
 if(verb==='commit'||verb==='merge'&&a==='--continue'){
  if(!pending)return fail('fatal: There is no merge in progress.');
  if(unresolved.length)return fail('error: Committing is not possible because you have unmerged files.',
   'hint: Fix them up in the work tree, and then use \'git add/rm <file>\'',
   'hint: as appropriate to mark resolution and make a commit.','fatal: Exiting because of an unresolved conflict.');
  const message=args[args.indexOf('-m')+1]&&args.includes('-m')?args[args.indexOf('-m')+1]:pending.message;
  if(!message.trim())return fail('Aborting commit due to empty commit message.');
  const next=commitMerge(s,message,pending.conflicted?'Resolved':'Merge commit');
  return send(['['+s.branch+' '+head(next)+'] '+message,...(Object.values(pending.tree).some(hasMarkers)?['# Warning: committed leftover conflict markers.']:[])],next);
 }
 if(verb==='merge'){
  if(pending)return fail('fatal: You have not concluded your merge (MERGE_HEAD exists).');
  const options=args.filter(item=>item.startsWith('--'));
  const messageIndex=args.indexOf('-m');
  const branch=args.find((arg,i)=>arg!=='-m'&&!arg.startsWith('--')&&(messageIndex<0||i!==messageIndex+1));
  const theirs=ref(branch), base=baseOf(current,theirs);
  if(!theirs||!base)return fail('merge: '+branch+' - not something we can merge');
  if(base===theirs)return send(['Already up to date.']);
  if(options.includes('--ff-only')&&base!==current)return fail('fatal: Not possible to fast-forward, aborting.');
  const incoming=s.objects[theirs].files;
  const original=s.objects[base].files;
  const dirty=changed(ours,s.desk);
  const blocked=dirty.filter(name=>incoming[name]!==original[name]&&incoming[name]!==ours[name]);
  if(blocked.length)return fail('error: Your local changes to the following files would be overwritten by merge:',
   ...blocked.map(n=>'\t'+n),'Please commit your changes or stash them before you merge.','Aborting');
  if(base===current&&!options.includes('--no-ff'))return send(
   ['Updating '+current+'..'+theirs,'Fast-forward',...diffstat(ours,incoming)],
   {...s,local:{...s.local,[s.branch]:theirs},desk:applyLocalEdits(incoming,s.desk,dirty),join:'Fast-forward'});
  const tree={}, conflicts={}, output=[];
  for(const name of names(original,ours,incoming)){
   const [old,left,right]=[original[name],ours[name],incoming[name]];
   if(left===right||old===right||old===left){
    const result=old===left?right:left;
    if(result!==undefined)tree[name]=result;
   }else if(left===undefined||right===undefined){
    tree[name]=left??right;
    conflicts[name]=left===undefined?'deleted by us':'deleted by them';
    output.push('CONFLICT (modify/delete): '+name+' deleted in '+(left===undefined?'HEAD':'the incoming branch')+' and modified on the other side.');
   }else{
    const result=mergeText(old,left,right,branch,s.diff3);
    output.push('Auto-merging '+name);
    tree[name]=result.text;
    if(result.conflict){
     conflicts[name]=old===undefined?'both added':'both modified';
     output.push('CONFLICT ('+(old===undefined?'add/add':'content')+'): Merge conflict in '+name);
    }
   }
  }
  const message=messageIndex<0?"Merge branch '"+branch+"'":args[messageIndex+1];
  const conflicted=Object.keys(conflicts).length>0;
  const next={...s,desk:applyLocalEdits(tree,s.desk,dirty),join:conflicted?'Conflict':'Ready to commit',
   pending:{before:s.desk,ours:current,theirs,base,tree,message,unresolved:conflicts,conflicted}};
  if(conflicted)return send([...output,'Automatic merge failed; fix conflicts and then commit the result.'],next,false);
  if(!options.includes('--no-edit')&&messageIndex<0)return send([...output,'# Edit the merge message or accept the default.'],next);
  return send([...output,"Merge made by the 'ort' strategy.",...diffstat(ours,tree)],commitMerge(next,message,'Merge commit'));
 }
 if((verb==='checkout'||verb==='restore')&&['--ours','--theirs'].includes(a)){
  if(!pending||!Object.hasOwn(pending.unresolved,b))return fail('error: path '+b+' is not unmerged');
  const file=s.objects[a==='--ours'?pending.ours:pending.theirs].files[b];
  return file===undefined?fail('error: path '+b+' does not have that stage'):send(verb==='checkout'?['Updated 1 path from the index']:[],editMergeFile(s,b,file));
 }
 if(verb==='add'&&pending){
  if(!Object.hasOwn(s.desk,a))return fail("fatal: pathspec '"+a+"' did not match any files");
  const remaining={...pending.unresolved};
  delete remaining[a];
  return send([],{...s,pending:{...pending,unresolved:remaining,tree:{...pending.tree,[a]:s.desk[a]}}});
 }
 if(verb==='diff'&&args.includes('--check')){
  const files=args.includes('--cached')?pending?.tree??ours:s.desk;
  const warnings=names(files).flatMap(n=>(files[n]??'').split('\n').flatMap((line,i)=>hasMarkers(line)?[n+':'+(i+1)+': leftover conflict marker']:[]));
  return send(warnings,s,!warnings.length);
 }
 if(verb==='show'&&a==='--stat'){
  const commit=s.objects[ref(b??'HEAD')];
  if(!commit)return fail('fatal: bad revision '+b);
  return send(['commit '+commit.id,...(commit.parents?.length===2?['Merge: '+commit.parents.join(' ')]:[]),
   'Author: '+(commit.author==='Ada'?'Ada Lovelace <ada@example.com>':'Sam <sam@example.com>'),'','    '+commit.msg,'',
   ...diffstat(s.objects[commit.parent]?.files??{},commit.files)]);
 }
 if(verb==='log'){
  const ids=[...ancestors(s.objects,current)];
  const line=id=>id+' '+s.objects[id].msg;
  const parent=s.objects[current].parents;
  if(args.includes('--graph')&&parent?.length===2){
   const base=baseOf(...parent);
   const left=[...ancestors(s.objects,parent[0])].filter(id=>id!==base);
   const right=[...ancestors(s.objects,parent[1])].filter(id=>id!==base&&!left.includes(id));
   return send(['*   '+line(current),'|\\',...right.map(id=>'| * '+line(id)),...left.map(id=>'* | '+line(id)),'|/', '* '+line(base)]);
  }
  return send(ids.map(id=>(args.includes('--graph')?'* ':'')+line(id)));
 }
 if(pending)return fail('Resolve or abort the merge before running that command.');
 if(verb==='push'){
  const remote=s.server[s.branch];
  if(remote&&!ancestors(s.objects,current).has(remote))return fail('! [rejected] (non-fast-forward)');
  return send(['# Offline push to origin',s.branch+' -> '+s.branch],{...s,server:{...s.server,[s.branch]:current},mirror:{...s.mirror,[s.branch]:current}});
 }
 if(verb==='pull')return mergeRun({...s,mirror:{...s.server}},'git merge --no-edit origin/'+s.branch);
 return syncRun(s,command);
}
