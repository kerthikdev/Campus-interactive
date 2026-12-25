export const original='inkwell-org/inkwell', ownerFork='ada/inkwell';
export const upstreamURL='https://github.com/'+original+'.git', forkURL='https://github.com/'+ownerFork+'.git';
export const feature='fix/emoji-heading-id';
const initial='a31d92c', updates=['bc190ab','c9db123','de33120','e43cd90'];
export const issues=[
 {id:48,title:'Headings lose their id when text has emoji',label:'good first issue'},
 {id:52,title:'Improve heading tests',label:'good first issue',assigned:'Sam'},
 {id:57,title:'Escape < in code spans',label:'good first issue',closed:true},
 {id:60,title:'Potential private security finding',label:'security'},
];
export function forkCounts(s){
 return {behind:s.fork?s.upstream.filter(id=>!s.fork.includes(id)).length:0,ahead:s.fork?.filter(id=>!s.upstream.includes(id)).length??0};
}
const tip=history=>history?.at(-1);
export function forkStart(exercise=0){
 const ready=exercise===2||exercise===3||exercise===4;
 return {exercise,upstream:[initial,...updates.slice(0,exercise===3?4:exercise>=2&&exercise<=4?3:0)],
  fork:ready?[initial]:null,local:ready?[initial]:null,mirror:exercise===3||exercise===4?[initial]:null,
  origin:ready?forkURL:null,remote:exercise===3||exercise===4?upstreamURL:null,branch:'main', feature:exercise===6?'fix/code-span-escaping':feature,
  work:null,remoteWork:null,mainOnly:true,pr:null,issue:exercise===6?57:48,closed:false,signed:false,tested:false,map:[]};
}
const digest=value=>{
 let hash=2166136261;
 for(const char of value)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 return (hash>>>0).toString(16).padStart(8,'0').slice(0,7);
};
const ff=(from,to)=>['Updating '+tip(from)+'..'+tip(to),'Fast-forward'];
const contains=(from,to)=>from.every(id=>to.includes(id));
export function forkRun(s,line,fields={}){
 const send=(output=[],state=s,ok=true)=>({output,state,ok,command:line});
 const fail=(...messages)=>send(messages,s,false);
 const [root,verb,a,b,c,d]=line.trim().replace(/^git push -u /,'git push ').split(/\s+/);
 if(line==='fork create'){
  if(s.fork)return send(['Open existing fork · '+ownerFork]);
  return send(['Create fork · '+ownerFork,'Forked from '+original],{...s,fork:[...s.upstream],parent:original,mainOnly:fields.mainOnly!==false});
 }
 if(line==='fork sync'){
  if(!s.fork)return fail('Create a fork first.');
  const {ahead,behind}=forkCounts(s);
  if(ahead&&behind)return fail('Update branch is blocked. Discard '+ahead+' commit'+(ahead===1?'':'s')+' would lose work. Preserve it on a branch first.');
  if(!behind)return send(['This branch is up to date with '+original+':main.']);
  return send(['Sync fork → Update branch'],{...s,fork:[...s.upstream]});
 }
 if(line==='fork upstream-update'){
  if(s.upstream.length>1)return fail('Lin’s updates are already available.');
  return send(['Lin publishes two commits on upstream main.'],{...s,upstream:[...s.upstream,...updates.slice(0,2)]});
 }
 if(line==='fork pr'){
  if(!s.remoteWork)return fail('Push the feature branch to your fork first.');
  if(s.pr)return fail('This branch already has a pull request.');
  if(fields.base!==original+':main'||fields.head!==ownerFork+':'+s.feature)return fail('Set the original project as base and your fork branch as head.');
  if(!new RegExp('\\b(?:fixes|closes|resolves) #'+s.issue+'\\b','i').test(fields.body??'')||!fields.test?.trim()||fields.allow!=='yes')
   return fail('Include a closing reference, a test plan, and allow maintainer edits for this exercise.');
  return send(['Compare across forks · PR #'+(s.issue===48?51:58),'Checks await maintainer approval.'],
   {...s,pr:{number:s.issue===48?51:58,state:'open',allow:true,checks:'waiting',requested:false,updated:false}});
 }
 if(line==='fork filter')return send(['Showing good first issue tickets.'],{...s,filtered:true});
 if(line==='fork test'){
  if(!s.signed||!s.work)return fail('Commit the update before running the exercise tests.');
  return send(['$ npm test','✓ Regression tests passed (simulated).'],{...s,tested:true});
 }
 if(line==='fork run-checks'){
  if(s.pr?.state!=='open')return fail('Open a pull request first.');
  return send(['Approve and run · checks passed'],{...s,pr:{...s.pr,checks:'passed'}});
 }
 if(line==='fork review'){
  if(s.pr?.state!=='open'||s.pr.checks!=='passed')return fail('Run the checks before Lin reviews.');
  return send(['Lin requests a regression test.'],{...s,pr:{...s.pr,requested:true}});
 }
 if(line==='fork maintainer-edit'){
  if(s.pr?.state!=='open'||!s.pr.allow)return fail('Maintainer edits are disabled.');
  const remoteWork=[...s.remoteWork,digest('Lin patch '+tip(s.remoteWork))];
  return send(['Lin pushed an edit to the head branch.'],{...s,remoteWork,pr:{...s.pr,checks:'waiting'}});
 }
 if(line==='fork merge'){
  if(s.pr?.state!=='open'||s.pr.checks!=='passed'||!s.pr.updated||!s.tested)return fail('Push Lin’s requested test and pass the checks first.');
  if(!s.signed)return fail('This project requires a sign-off.');
  return send(['Squash and merge · #'+s.issue+' closed'],{...s,upstream:[...s.upstream,digest('Squash '+tip(s.remoteWork))],pr:{...s.pr,state:'merged'},closed:true});
 }
 if(root!=='git')return fail('Use a Git command shown in this offline exercise.');
 if(verb==='clone'){
  if(![upstreamURL,forkURL].includes(a)||a===forkURL&&!s.fork)return fail('Repository not available. Create the fork and check its URL.');
  return send(["Cloning into 'inkwell'...",'# Offline example. Transfer counters vary by repository.'],
   {...s,local:[...(a===forkURL?s.fork:s.upstream)],origin:a,branch:'main',remote:null,mirror:null,work:null});
 }
 if(verb==='push'&&(a==='upstream'||a==='origin'&&s.origin===upstreamURL)){
  if(a==='upstream'&&s.noPush)return fail('# Simulated: upstream’s push URL is no_push.');
  return fail('remote: Permission to '+original+'.git denied to ada.',"fatal: unable to access '"+upstreamURL+"/': The requested URL returned error: 403");
 }
 if(!s.local)return fail('Clone a repository first.');
 if(verb==='remote'&&a==='-v'){
  const rows=(name,url,push=url)=>url?[name+'\t'+url+' (fetch)',name+'\t'+push+' (push)']:[];
  return send([...rows('origin',s.origin),...rows('upstream',s.remote,s.noPush?'no_push':s.remote)],{...s,inspected:true});
 }
 if(verb==='remote'&&['add','set-url'].includes(a)){
  if(a==='set-url'&&b==='--push'&&c==='upstream'&&d==='no_push'&&s.remote)return send([],{...s,noPush:true,inspected:false});
  if(b!=='upstream'||!/^https:\/\/github\.com\/[^\s]+\.git$/.test(c??''))return fail('Enter an HTTPS repository URL for upstream.');
  if(a==='add'&&s.remote)return fail('error: remote upstream already exists.');
  if(a==='set-url'&&!s.remote)return fail("error: No such remote 'upstream'");
  return send([],{...s,remote:c,inspected:false,mirror:null});
 }
 if(verb==='fetch'&&a==='upstream'){
  if(s.remote!==upstreamURL)return fail('Check the upstream remote URL.');
  if(tip(s.mirror)===tip(s.upstream))return send();
  return send(['From '+upstreamURL.slice(0,-4),s.mirror?'   '+tip(s.mirror)+'..'+tip(s.upstream)+'  main -> upstream/main':' * [new branch]      main       -> upstream/main'],
   {...s,mirror:[...s.upstream]});
 }
 if(verb==='switch'&&a==='main')return send([s.branch==='main'?"Already on 'main'":"Switched to branch 'main'"],{...s,branch:'main'});
 if(verb==='switch'&&a==='-c'&&b===s.feature&&c==='upstream/main'){
  if(s.work)return fail('This feature branch already exists.');
  if(!s.mirror)return fail('Fetch upstream first.');
  return send(["Switched to a new branch '"+b+"'"],{...s,branch:b,work:[...s.mirror]});
 }
 if(verb==='switch'&&a===s.feature&&s.work)return send(["Switched to branch '"+a+"'"],{...s,branch:a});
 if(verb==='merge'||verb==='pull'){
  const history=verb==='pull'&&s.branch==='main'?s.fork:a==='upstream/main'?s.mirror:a==='main'?s.local:null;
  if(!history)return fail('Fetch the remote and choose a branch to integrate.');
  const current=s.branch==='main'?s.local:s.work;
  if(contains(history,current))return send(['Already up to date.']);
  if(contains(current,history))return send(ff(current,history),{...s,[s.branch==='main'?'local':'work']:[...history]});
  if(s.branch==='main')return fail('Main has diverged. Preserve the local commits before integrating.');
  return send(["Merge made by the 'ort' strategy."],{...s,work:[...new Set([...current,...history]),digest(tip(current)+tip(history))]});
 }
 if(verb==='commit'&&a==='-s'&&s.branch===s.feature){
  const message=line.match(/-m "([^"]+)"/)?.[1];
  if(!message)return fail('Include a message with git commit -s -m "message".');
  const id=digest(tip(s.work)+message);
  return send(['['+s.branch+' '+id+'] '+message,'# Commit trailer','Signed-off-by: Ada Lovelace <ada@example.com>'],
   {...s,work:[...s.work,id],signed:true,tested:false,revision:(s.revision??0)+1});
 }
 if(verb==='push'&&a==='origin'&&s.origin===forkURL){
  if(b==='main'){
   if(!contains(s.fork,s.local))return fail('! [rejected] main -> main (non-fast-forward)');
   return send(['To '+forkURL,'   '+tip(s.fork)+'..'+tip(s.local)+'  main -> main'],{...s,fork:[...s.local]});
  }
  if(b==='--delete'&&c===s.feature&&s.closed&&s.remoteWork)return send([' - [deleted]         '+c],{...s,remoteWork:null});
  if((b===s.feature||b==='-u'&&c===s.feature)&&s.work){
   if(s.remoteWork&&!contains(s.remoteWork,s.work))return fail('! [rejected] '+s.feature+' (non-fast-forward)');
   const changed=tip(s.work)!==tip(s.remoteWork);
   const pr=s.pr?.state==='open'&&changed?{...s.pr,checks:'waiting',updated:s.pr.requested&&s.revision>s.pushedRevision}:s.pr;
   return send(['To '+forkURL,(s.remoteWork?'   ':' * [new branch]      ')+s.feature+' -> '+s.feature],
    {...s,remoteWork:[...s.work],pr,pushedRevision:s.revision});
  }
 }
 if(verb==='branch'&&['-d','-D'].includes(a)&&b===s.feature&&s.work&&s.branch==='main'){
  if(!contains(s.work,s.local)&&a==='-d')return fail("error: the branch '"+b+"' is not fully merged");
  if(!s.closed||tip(s.local)!==tip(s.upstream))return fail('Verify the PR merged and update local main first.');
  return send(['Deleted branch '+b+' (was '+tip(s.work)+').'],{...s,work:null});
 }
 return fail('Choose a command shown in this offline exercise.');
}
