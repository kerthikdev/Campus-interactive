import { HTTPS,passwordFailure,startAuth,authAction } from './auth-sim.js';
import { createRepo,githubState } from './github-sim.js';
import { hunks } from './patch.js';

export const url=HTTPS;
const demoAuth=authAction(startAuth('token'),'issue',{repo:'notes-app',scope:'write',expiry:'30'}).state;
const address='github.com:ada/notes-app.git';
const root='4c1d2e7';
const initial={'app.js':'export const app = "notes";\n','search.js':'export const limit = 5;\nexport const label = "Search";\n','README.md':'# Notes app\n'};
const digest=text=>{
 let hash=2166136261;
 for(const character of text) hash=Math.imul(hash^character.charCodeAt(0),16777619);
 return (hash>>>0).toString(16).padStart(8,'0').slice(0,7);
};
export const head=s=>s.branch?s.local[s.branch]:s.detached;
export const ancestry=(s,tip)=>{
 const chain=[];
 while(tip&&s.objects[tip]){chain.push(tip);tip=s.objects[tip].parent;}
 return chain;
};
const upstreamBranch=s=>typeof s.upstream[s.branch]==='string'?s.upstream[s.branch]:s.branch;
export function counts(s){
 const local=ancestry(s,head(s)),remote=ancestry(s,s.mirror[upstreamBranch(s)]);
 return {ahead:remote.length?local.filter(id=>!remote.includes(id)).length:0,behind:remote.filter(id=>!local.includes(id)).length};
}
const changed=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(name=>a[name]!==b[name]);
const saved=s=>s.objects[head(s)].files;
function add(s,parent,msg,edits,author){
 const files={...s.objects[parent].files,...edits};
 const id=digest(JSON.stringify([parent,msg,files,author]));
 return [{...s,objects:{...s.objects,[id]:{id,parent,msg,edits,files,author}}},id];
}
export function adaCommit(s,msg='Add Ada’s notes'){
 const edits=Object.fromEntries(changed(saved(s),s.desk).map(name=>[name,s.desk[name]]));
 if(!Object.keys(edits).length) edits['README.md']=s.desk['README.md']+msg+'\n';
 const [next,id]=add(s,head(s),msg,edits,'Ada');
 return {...next,local:s.branch?{...s.local,[s.branch]:id}:s.local,detached:s.branch?null:id,desk:next.objects[id].files};
}
export function samPush(s){
 const parent=s.server.main??root;
 const [next,id]=add(s,parent,'Sam updates search '+(s.sam+1),
  {'search.js':`export const limit = ${6+s.sam};\nexport const label = "Find notes";\n`},'Sam');
 return {...next,sam:s.sam+1,server:{...s.server,main:id}};
}
export function syncStart(kind){
 const repo=createRepo(githubState(),{name:'notes-app',visibility:'private'}).repo;
 let s={kind,syncEnabled:true,repo,objects:{[root]:{id:root,parent:null,msg:'Add notes list',files:initial,edits:initial,author:'Ada'}},
 branch:'main',detached:null,local:{main:root},server:{main:root},mirror:{main:root},desk:{...initial},
 remoteName:kind==='origin'?'':'origin',remoteUrl:kind==='origin'?'':url,upstream:{main:true},authorized:true,auth:demoAuth,
 sam:0,rebase:false,prune:false,prior:null,forced:false};
 if(kind==='first'){
  s=adaCommit(adaCommit(s,'Set up notes'),'Document notes');
  s={...s,server:{},mirror:{},upstream:{}};
 }
 if(kind==='push'){s={...s,branch:'search',local:{...s.local,search:root}};return adaCommit(s,'Add search draft');}
 if(['fetch','rebase','reject'].includes(kind)) s=samPush(samPush(s));
 if(['rebase','reject'].includes(kind))s=adaCommit(s);
 if(kind==='head'||kind==='switch'||kind==='delete'||kind==='branch-recap'){
  const [next,id]=add(s,root,'Start search',{'app.js':'export const app = "search preview";\n'},'Sam');
  s={...next,local:{...next.local,search:id}};
  if(kind==='switch')s={...s,desk:{...s.desk,'app.js':s.desk['app.js']+'// Fix login\n'}};
  if(kind==='delete'||kind==='branch-recap')s={...s,local:{...s.local,docs:root,old:root},server:{...s.server,old:root},mirror:{...s.mirror,old:root,stale:id}};
 }
 return s;
}
const unknown=name=>`fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.`;
const resolve=(s,name)=>name==='HEAD'?head(s):name==='HEAD^'?s.objects[head(s)].parent:
 name?.startsWith(s.remoteName+'/')?s.mirror[name.slice(s.remoteName.length+1)]:Object.hasOwn(s.local,name)?s.local[name]:Object.keys(s.objects).filter(id=>id.startsWith(name??'~')).reduce((match,id,_,all)=>all.length===1?id:undefined,undefined);
const diffSummary=(a,b)=>changed(a,b).flatMap(name=>{
 const delta=hunks(a[name],b[name]), plus=delta.reduce((n,h)=>n+h.added.length,0), minus=delta.reduce((n,h)=>n+h.removed.length,0);
 return [` ${name} | ${plus+minus} ${'+'.repeat(plus)}${'-'.repeat(minus)}`,` 1 file changed, ${plus} insertions(+), ${minus} deletions(-)`];
});
export const reconciledHint=[
 'hint: You have divergent branches and need to specify how to reconcile them.',
 'hint: You can do so by running one of the following commands sometime before',
 'hint: your next pull:', 'hint:',
 'hint:   git config pull.rebase false  # merge','hint:   git config pull.rebase true   # rebase','hint:   git config pull.ff only       # fast-forward only',
 'hint:', 'hint: You can replace "git config" with "git config --global" to set a default',
 'hint: preference for all repositories. You can also pass --rebase, --no-rebase,',
 'hint: or --ff-only on the command line to override the configured default per',
 'hint: invocation.','fatal: Need to specify how to reconcile divergent branches.',
];
export function validBranch(name){
 return !!name && !/^[-/]|[/.]$/.test(name) && name!=='@' && !/[\x00-\x20\x7f~^:?*\[\\]|\.\.|@\{|\/\//.test(name)
  && !name.split('/').some(part=>part.startsWith('.')||part.endsWith('.lock'));
}
export function syncRun(s,command){
 const tokens=(command.trim().match(/"[^"]*"|'[^']*'|[^\s]+/g)??[]).map(t=>t.replace(/^(['"])(.*)\1$/,'$2'));
 const [git,verb,...args]=tokens;
 const send=(output=[],state=s,ok=true)=>({state,output,ok});
 const fail=(...lines)=>send(lines,s,false);
 if(git!=='git')return fail('Use a Git command in this offline exercise.');
 const [a,b,c]=args;
 const remote=s.remoteName;
 const short=(id)=>s.objects[id];
 if(verb==='status'){
  const {ahead,behind}=counts(s);
  const tracking=`'${remote}/${upstreamBranch(s)}'`;
  const relation=!s.upstream[s.branch]||!s.mirror[upstreamBranch(s)]?[]:
   ahead&&behind?[`Your branch and ${tracking} have diverged,`,`and have ${ahead} and ${behind} different commits each, respectively.`]:
   ahead?[`Your branch is ahead of ${tracking} by ${ahead} commit${ahead===1?'':'s'}.`,'  (use "git push" to publish your local commits)']:
   behind?[`Your branch is behind ${tracking} by ${behind} commit${behind===1?'':'s'}, and can be fast-forwarded.`,'  (use "git pull" to update your local branch)']:
   [`Your branch is up to date with ${tracking}.`];
  return send([s.branch?'On branch '+s.branch:'HEAD detached at '+head(s),...relation,'',
   ...(changed(saved(s),s.desk).length?['Changes not staged for commit:',...changed(saved(s),s.desk).map(name=>'\tmodified:   '+name)]:['nothing to commit, working tree clean'])]);
 }
 if(verb==='remote'){
  if(a==='-v')return send(remote?['fetch','push'].map(direction=>`${remote}\t${s.remoteUrl} (${direction})`):[]);
  if(a==='add'&&b&&c){if(remote===b)return fail(`error: remote ${b} already exists.`);return send([],{...s,remoteName:b,remoteUrl:c});}
  if(a==='set-url'&&b===remote&&c)return send([],{...s,remoteUrl:c});
  if(a==='rename'&&b===remote&&c)return send([],{...s,remoteName:c});
  return fail(`error: No such remote '${b??''}'`);
 }
 if(verb==='config'&&['pull.rebase','fetch.prune'].includes(a)&&['true','false'].includes(b))return send([],{...s,[a==='pull.rebase'?'rebase':'prune']:b==='true'});
 if(verb==='commit'){
  if(a!=='-m'||!b?.trim())return fail('Aborting commit due to empty commit message.');
  const next=adaCommit(s,b);
  return send([`[${s.branch??'detached HEAD'} ${head(next)}] ${b}`],next);
 }
 if(verb==='log'){
  const ids=[...new Set((args.includes('--all')?[...Object.values(s.local),...Object.values(s.mirror),head(s)]:[head(s)]).flatMap(id=>ancestry(s,id)))];
  return send(ids.map(id=>{
   const refs=[...(head(s)===id?[s.branch?'HEAD -> '+s.branch:'HEAD']:[]),
    ...Object.entries(s.local).filter(([name,tip])=>tip===id&&name!==s.branch).map(([name])=>name),
    ...Object.entries(s.mirror).filter(([,tip])=>tip===id).map(([name])=>remote+'/'+name)];
   return (args.includes('--graph')?'* ':'')+id+(refs.length?' ('+refs.join(', ')+')':'')+' '+short(id).msg;
  }));
 }
 if(verb==='branch'){
  if(!a||['-v','-a','-r'].includes(a)){
   const local=a==='-r'?[]:Object.keys(s.local).sort().map(name=>(name===s.branch?'* ':'  ')+name+(a==='-v'?' '+s.local[name]+' '+short(s.local[name]).msg:''));
   return send([...local,...(['-a','-r'].includes(a)?Object.keys(s.mirror).sort().map(name=>'  '+(a==='-a'?'remotes/':'')+remote+'/'+name):[])]);
  }
  if(['-d','-D'].includes(a)){
   if(!Object.hasOwn(s.local,b))return fail(`error: branch '${b}' not found`);
   if(s.branch===b)return fail(`error: cannot delete branch '${b}' used by worktree at '/home/ada/notes-app'`);
   if(a==='-d'&&!ancestry(s,head(s)).includes(s.local[b]))return fail(`error: the branch '${b}' is not fully merged`,`hint: If you are sure you want to delete it, run 'git branch -D ${b}'`);
   const local={...s.local};delete local[b];
   const upstream={...s.upstream};delete upstream[b];
   return send([`Deleted branch ${b} (was ${s.local[b]}).`],{...s,local,upstream});
  }
  if(a==='-m'||a==='-M'){
   const old=c?b:s.branch,name=c??b;
   if(!validBranch(name))return fail(`fatal: '${name}' is not a valid branch name`);
   if(!Object.hasOwn(s.local,old))return fail(`fatal: No branch named '${old}'.`);
   if(a==='-m'&&Object.hasOwn(s.local,name))return fail(`fatal: a branch named '${name}' already exists`);
   const local={...s.local};delete local[old];local[name]=s.local[old];
   const upstream={...s.upstream};delete upstream[old];
   if(s.upstream[old])upstream[name]=s.upstream[old]===true?old:s.upstream[old];
   return send([],{...s,local,upstream,branch:s.branch===old?name:s.branch});
  }
  if(!validBranch(a))return fail(`fatal: '${a}' is not a valid branch name`);
  if(Object.hasOwn(s.local,a))return fail(`fatal: a branch named '${a}' already exists`);
  const target=b?resolve(s,b):head(s);
  return target?send([],{...s,local:{...s.local,[a]:target}}):fail(unknown(b));
 }
 if(verb==='switch'){
  const creating=a==='-c',detach=a==='--detach';
  const name=creating?b:detach?null:a==='-'?s.prior:a;
  const target=creating?(c?resolve(s,c):head(s)):detach?resolve(s,b):Object.hasOwn(s.local,name)?s.local[name]:undefined;
  if(creating&&!validBranch(name))return fail(`fatal: '${name}' is not a valid branch name`);
  if(creating&&Object.hasOwn(s.local,name))return fail(`fatal: a branch named '${name}' already exists`);
  if(!target)return fail(resolve(s,a)?`fatal: a branch is expected, got commit '${a}'`:`fatal: invalid reference: ${b??a}`,...(resolve(s,a)?['hint: If you want to detach HEAD at the commit, try again with the --detach option.']:[]));
  const edits=changed(saved(s),s.desk);
  const conflict=edits.filter(file=>saved(s)[file]!==short(target).files[file]&&s.desk[file]!==short(target).files[file]);
  if(conflict.length)return fail('error: Your local changes to the following files would be overwritten by checkout:',...conflict.map(file=>'\t'+file),'Please commit your changes or stash them before you switch branches.','Aborting');
  const desk={...short(target).files,...Object.fromEntries(edits.map(file=>[file,s.desk[file]]))};
  const leaving=!s.branch&&!Object.values(s.local).some(id=>ancestry(s,id).includes(head(s)))&&!creating;
  return send([...(leaving?['Warning: you are leaving 1 commit behind, not connected to','any of your branches:','',`  ${head(s)} ${short(head(s)).msg}`,'',
   'If you want to keep it by creating a new branch, this may be a good time','to do so with:','',` git branch <new-branch-name> ${head(s)}`,'']:[]),
   detach?`HEAD is now at ${target} ${short(target).msg}`:`Switched to ${creating?'a new ':''}branch '${name}'`],
   {...s,prior:s.branch??s.prior,branch:name,detached:detach?target:null,desk,local:creating?{...s.local,[name]:target}:s.local});
 }
 if(!['push','fetch','pull'].includes(verb))return fail('This exercise supports remote, branch, switch, commit, log, status, fetch, pull, and push.');
 if(!remote)return verb==='fetch'?send():fail(verb==='push'?'fatal: No configured push destination.':'There is no tracking information for the current branch.');
 if(s.remoteUrl!==url)return fail("remote: Repository not found.");
 if(!s.authorized||!authAction(s.auth??startAuth('token'),'connect').ok)return fail(...passwordFailure);
 if(verb==='push'){
  const named=args.filter(arg=>!arg.startsWith('-'));
  const set=args.includes('-u')||args.includes('--set-upstream');
  const name=named[1]??s.branch;
  const target=Object.hasOwn(s.local,name)?s.local[name]:null, previous=s.server[name];
  if(!name)return fail('fatal: You are not currently on a branch.');
  if(!named.length&&!s.upstream[name])return fail(`fatal: The current branch ${name} has no upstream branch.`,
   'To push the current branch and set the remote as upstream, use','',`    git push --set-upstream ${remote} ${name}`);
  if(named[0]&&named[0]!==remote)return fail(`fatal: '${named[0]}' does not appear to be a git repository`);
  if(args.includes('--delete')){
   if(!previous)return fail(`error: unable to delete '${name}': remote ref does not exist`);
   const server={...s.server},mirror={...s.mirror};delete server[name];delete mirror[name];
   return send(['To '+address,` - [deleted]         ${name}`],{...s,server,mirror});
  }
  if(!target)return fail(`error: src refspec ${name} does not match any`);
  const diverged=previous&&!ancestry(s,target).includes(previous);
  if(diverged&&!args.some(flag=>flag==='--force'||flag==='-f')){
   const known=s.mirror[name]===previous;
   return fail('To '+address,` ! [rejected]        ${name} -> ${name} (${known?'non-fast-forward':'fetch first'})`,`error: failed to push some refs to '${address}'`,
    ...(known?['hint: Updates were rejected because the tip of your current branch is behind','hint: its remote counterpart. If you want to integrate the remote changes,','hint: use \'git pull\' before pushing again.']:
     ['hint: Updates were rejected because the remote contains work that you do not','hint: have locally. This is usually caused by another repository pushing to','hint: the same ref. If you want to integrate the remote changes, use',"hint: 'git pull' before pushing again."]),
    "hint: See the 'Note about fast-forwards' in 'git push --help' for details.");
  }
  const transfer=!previous?['Enumerating objects: 9, done.','Counting objects: 100% (9/9), done.','Writing objects: 100% (9/9), 1.02 KiB | 1.02 MiB/s, done.','Total 9 (delta 0), reused 0 (delta 0), pack-reused 0']:[];
  return send([...(target===previous?['Everything up-to-date']:[...transfer,'To '+address,
   previous?` ${diverged?'+':' '} ${previous}${diverged?'...':'..'}${target}  ${name} -> ${name}${diverged?' (forced update)':''}`:` * [new branch]      ${name} -> ${name}`]),
   ...(set?[`branch '${name}' set up to track '${remote}/${name}'.`]:[])],
   {...s,forced:s.forced||!!diverged,server:{...s.server,[name]:target},mirror:{...s.mirror,[name]:target},upstream:set?{...s.upstream,[name]:true}:s.upstream});
 }
 const mirror={...s.mirror,...s.server};
 const fetched=Object.entries(s.server).filter(([name,id])=>id!==s.mirror[name]).map(([name,id])=>
  s.mirror[name]?`   ${s.mirror[name]}..${id}  ${name}       -> ${remote}/${name}`:` * [new branch]      ${name}       -> ${remote}/${name}`);
 if(s.prune||args.includes('--prune'))for(const name of Object.keys(mirror))if(!Object.hasOwn(s.server,name)){
  delete mirror[name];fetched.push(` - [deleted]         (none)     -> ${remote}/${name}`);
 }
 const output=fetched.length?['From '+address.slice(0,-4),...fetched]:[];
 const next={...s,mirror};
 if(verb==='fetch')return send(output,next);
 const local=head(s),remoteTip=mirror[upstreamBranch(s)];
 if(!remoteTip)return send([...output,'There is no tracking information for the current branch.'],next,false);
 if(ancestry(s,local).includes(remoteTip))return send([...output,'Already up to date.'],next);
 if(changed(saved(s),s.desk).length)return send([...output,'error: cannot pull with rebase: You have unstaged changes.'],next,false);
 if(ancestry(s,remoteTip).includes(local))return send([...output,`Updating ${local}..${remoteTip}`,'Fast-forward',...diffSummary(saved(s),short(remoteTip).files)],
  {...next,local:{...s.local,[s.branch]:remoteTip},desk:short(remoteTip).files});
 if(!args.includes('--rebase')&&!s.rebase)return send([...output,...reconciledHint],next,false);
 let current=next, tip=remoteTip;
 for(const id of ancestry(s,local).filter(id=>!ancestry(s,remoteTip).includes(id)).reverse()){
  // Fixture edits touch separate files, so no conflict workflow is required here.
  [current,tip]=add(current,tip,short(id).msg,short(id).edits,short(id).author);
 }
 return send([...output,`Successfully rebased and updated refs/heads/${s.branch}.`],
  {...current,local:{...s.local,[s.branch]:tip},desk:current.objects[tip].files});
}
