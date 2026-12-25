import { breakingPhoto, historyDemo, revision } from './history.js';
import { applyHunks, hunks } from './patch.js';

export const cleanCaption = 'Fix login crash when email is empty';
export const badSearch = breakingPhoto.hash;
const date = 'Mon Dec 7 10:12:03 2026 +0530';
const author = 'Ada Lovelace';
const email = 'ada@example.com';
const stamp = '2026-12-07 10:12:03 +0530';

function photo(snapshot, parent, msg, salt = '', changedFrom = parent?.snapshot ?? {}) {
  const hashInput = JSON.stringify([snapshot,parent?.hash,msg,salt]);
  let hash = 2166136261;
  for (const char of hashInput) hash = Math.imul(hash ^ char.charCodeAt(0),16777619);
  // Stable simulated object IDs. Live Git hashes the serialized commit object.
  const fullHash = (hash >>> 0).toString(16).padStart(8,'0').repeat(5);
  return {hash:fullHash.slice(0,7),fullHash,parent:parent?.hash ?? null,parents:parent?[parent.hash]:[],
    msg,author,email,date,stamp,snapshot,changed:changes(changedFrom,snapshot)};
}

const changes = (a,b) => [...new Set([...Object.keys(a),...Object.keys(b)])].sort().filter(name=>a[name]!==b[name]);
const filesFrom = snapshot => Object.fromEntries(Object.entries(snapshot).map(([name,content])=>[name,{content,tracked:true}]));
const edit = (state,name,extra) => ({...state,files:{...state.files,[name]:{content:state.files[name].content+extra,tracked:true}}});
const box = state => {
  const result = {...state.commits.at(-1).snapshot};
  for(const [name,content] of Object.entries(state.index)) {
    if(content===undefined) delete result[name];
    else result[name]=content;
  }
  return result;
};

export function rememberUndo(state, previous, message) {
  const entry = {hash:state.head,message};
  const objects = {...previous.objects,...Object.fromEntries(state.commits.map(commit=>[commit.hash,commit]))};
  return {...state,objects,reflog:[entry,...previous.reflog]};
}

export function undoDemo(scenario = 'reset') {
  const defaults = {historyEnabled:true,undoEnabled:true,repoExists:true,directory:'notes-app',
    staged:new Set(),index:{},identity:{name:author,email},config:{local:{},global:{},system:{}},
    repositories:{'notes-app':{}},remotes:{},mistakes:0,edits:0};
  const start = photo({'app.js':'export const app = "notes";\n','README.md':'# Notes app\n',
    'style.css':'body { color: #222; }\n','search.js':'export const search = "q";\n'},null,'Start notes-app');
  const list = photo({...start.snapshot,'app.js':start.snapshot['app.js']+'export const layout = "list";\n'},start,'Add notes list');
  const tip = photo({...list.snapshot,'app.js':list.snapshot['app.js']+'export const login = "ready";\n'},list,
    ['amend','rescue'].includes(scenario)?'fixx login':scenario==='rescue-watch'?'Add search box':'Fix login crash');
  const branch = scenario==='revert' ? historyDemo().commits.map(commit=>({...commit,shared:true})) : [start,list,tip];
  const head = branch.at(-1);
  const reflog = [];
  for(let commit=head;commit;commit=branch.find(item=>item.hash===commit.parent)) {
    reflog.push({hash:commit.hash,message:commit.parents.length>1?'merge search: Merge made by the \'ort\' strategy.':
      'commit'+(commit.parent?'':' (initial)')+': '+commit.msg});
  }
  let state = {...defaults,commits:branch,head:head.hash,files:filesFrom(head.snapshot),
    objects:Object.fromEntries(branch.map(commit=>[commit.hash,commit])),reflog};
  if(scenario==='restore') {
    state=edit(state,'app.js','exprot const typo = true;\n');
    return edit(state,'style.css','.notes { padding: 1rem; }\n');
  }
  if(scenario==='unstage') {
    state=edit(edit(edit(state,'app.js','export const sort = "date";\n'),'style.css','.notes { padding: 1rem; }\n'),'README.md','Setup notes\n');
    return {...state,staged:new Set(['app.js','README.md','style.css']),
      index:Object.fromEntries(['app.js','README.md','style.css'].map(name=>[name,state.files[name].content]))};
  }
  if(scenario==='amend') return edit(state,'README.md','Run npm install.\n');
  if(scenario==='hard') return edit(state,'app.js','export const draft = true;\n');
  if(scenario==='rescue-watch') return undoCommand(state,'reset',['--hard','HEAD~2']).state;
  if(scenario==='rescue') {
    const staged = edit(state,'README.md','Run npm install.\n');
    const ready = {...staged,staged:new Set(['README.md']),index:{'README.md':staged.files['README.md'].content}};
    const amended = undoCommand(ready,'commit',['--amend','-m',cleanCaption]).state;
    return undoCommand(amended,'reset',['--hard','HEAD~2']).state;
  }
  return state;
}

export function undoCommand(state, verb, args, { revertMessage } = {}) {
  if (!state.undoEnabled) return null;
  const reply = (output=[],next=state,ok=true,extra={})=>({output,state:next,ok,...extra});
  const fail = (...output) => reply(output,state,false);
  const missing = value => fail(`fatal: ambiguous argument '${value}': unknown revision or path not in the working tree.`);
  const head = state.commits.at(-1);
  const flag = key => args.includes(key);
  const value = args.find(arg=>!arg.startsWith('-'));
  if (verb==='reflog') {
    return reply(state.reflog.map(({hash,message},index)=>`${hash}${hash===state.head?' (HEAD -> main)':''} HEAD@{${index}}: ${message}`));
  }
  if (verb==='restore' && flag('--staged') && Object.hasOwn(head.snapshot,args.at(-1)) && !state.staged.has(args.at(-1))) return reply();
  if (verb==='reset') {
    const mode = flag('--hard')?'hard':flag('--soft')?'soft':'mixed';
    const target = revision(state,value??'HEAD');
    if (!target) return missing(value);
    const currentBox = box(state);
    const commits = [];
    const reachable = new Set();
    const visit = commit => {
      if (!commit || reachable.has(commit.hash)) return;
      reachable.add(commit.hash);
      for(const parent of commit.parents) visit(state.objects[parent]);
      commits.push(commit);
    };
    visit(target);
    const staged = mode==='soft'?changes(target.snapshot,currentBox):[];
    let files = {...state.files};
    if(mode==='hard') {
      for(const name of Object.keys(currentBox)) delete files[name];
      files={...files,...filesFrom(target.snapshot)};
    } else if(mode==='mixed') {
      files=Object.fromEntries(Object.entries(files).map(([name,file])=>[name,{...file,tracked:Object.hasOwn(target.snapshot,name)}]));
    }
    const index=Object.fromEntries(staged.map(name=>[name,currentBox[name]]));
    const output = mode==='hard' ? [`HEAD is now at ${target.hash} ${target.msg}`] : [];
    if(mode==='mixed') {
      const edited=changes(target.snapshot,Object.fromEntries(Object.entries(files).map(([name,file])=>[name,file.content])))
        .filter(name=>Object.hasOwn(target.snapshot,name));
      if(edited.length) output.push('Unstaged changes after reset:',...edited.map(name=>`${files[name]?'M':'D'}\t${name}`));
    }
    return reply(output,rememberUndo({...state,head:target.hash,commits,files,staged:new Set(staged),index},state,'reset: moving to '+(value??'HEAD')));
  }
  const amend=verb==='commit'&&flag('--amend');
  if(!amend&&verb!=='revert') return null;
  let before=head.snapshot,next=box(state),subject,body='',parent=head,reverts;
  if(amend) {
    parent=state.objects[head.parent];
    before=parent?.snapshot??{};
    subject=flag('--no-edit')?head.msg:args[args.indexOf('-m')+1]?.trim();
    if(!subject||(!flag('--no-edit')&&!flag('-m'))) return fail('Aborting commit due to empty commit message.');
  } else {
    const mainline=args.indexOf('-m');
    const targetName=args.find((arg,index)=>!arg.startsWith('-')&&(mainline<0||index!==mainline+1));
    const target=revision(state,targetName??'HEAD');
    if(!target) return missing(targetName);
    if(target.parents.length>1&&mainline<0) return fail(`error: commit ${target.fullHash} is a merge but no -m option was given.`,'fatal: revert failed');
    const selectedParent=Number(mainline<0?1:args[mainline+1]);
    if (!Number.isInteger(selectedParent)||selectedParent<1||selectedParent>Math.max(1,target.parents.length)) {
      return fail(`error: commit ${target.fullHash} does not have parent ${selectedParent}`,'fatal: revert failed');
    }
    if(state.staged.size||changes(head.snapshot,Object.fromEntries(Object.entries(state.files).filter(([,file])=>file.tracked).map(([name,file])=>[name,file.content]))).length) {
      return fail('error: your local changes would be overwritten by revert.','hint: commit your changes or stash them to proceed.','fatal: revert failed');
    }
    const old=state.objects[target.parents[selectedParent-1]]?.snapshot??{};
    next={...before};
    for(const name of changes(old,target.snapshot)) {
      if(before[name]===target.snapshot[name]) {
        if(old[name]===undefined) delete next[name];
        else next[name]=old[name];
      } else {
        const chunks=hunks(target.snapshot[name],old[name]);
        const current=before[name]?.trimEnd().split('\n')??[];
        if(!chunks.every(chunk=>chunk.removed.length&&chunk.removed.every((line,i)=>current[chunk.start+i]===line))) {
          return fail(`CONFLICT (content): Merge conflict in ${name}`,`error: could not revert ${target.hash}... ${target.msg}`);
        }
        next[name]=applyHunks(before[name],chunks);
      }
    }
    subject=`Revert "${target.msg}"`;
    reverts=target.fullHash;
    body=`This reverts commit ${reverts}.`;
    if(!flag('--no-edit')&&revertMessage===undefined) return reply([],state,true,{editor:{subject,body}});
    if(revertMessage!==undefined) {
      const [title,...description]=revertMessage.trim().split('\n');
      if(!title.trim()) return fail('Aborting commit due to empty commit message.');
      subject=title.trim();
      body=description.join('\n').trim();
    }

  }
  const record=photo(next,parent,subject,String(state.reflog.length),before);
  if(body) record.body=body;
  if(reverts) record.reverts=reverts;
  const files={...state.files};
  for(const name of changes(head.snapshot,next)) {
    if(next[name]===undefined) delete files[name];
    else if(!amend||files[name]?.content===next[name]) files[name]={content:next[name],tracked:true};
  }
  const shortstat=record.changed.flatMap(name=>hunks(before[name],next[name]));
  const added=shortstat.reduce((n,hunk)=>n+hunk.added.length,0);
  const removed=shortstat.reduce((n,hunk)=>n+hunk.removed.length,0);
  const output=[`[main ${record.hash}] ${subject}`,...(amend?[' Date: '+head.date]:[])];
  if(record.changed.length) output.push(` ${record.changed.length} file${record.changed.length===1?'':'s'} changed`+
    (added?`, ${added} insertion${added===1?'':'s'}(+)`:'')+(removed?`, ${removed} deletion${removed===1?'':'s'}(-)`:''));
  const commits=[...(amend?state.commits.slice(0,-1):state.commits),record];
  return reply(output,rememberUndo({...state,commits,head:record.hash,files,staged:new Set(),index:{}},state,(amend?'commit (amend): ':'revert: ')+subject));
}
