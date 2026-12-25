import { createRepo,githubState,normalizeRepo,repoPage,canSee,canPush,invite,accept,visibility } from '../sim/github-sim.js';
import { historyDemo } from '../sim/history.js';

const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const btn=(id,name,active)=>`<button class="btn btn--sm" type="button" data-action="gh-${e(id)}"${active===undefined?'':` aria-pressed="${active}"`}>${e(name)}</button>`;
const cards=[['Commit','git'],['Branch','both'],['Log','git'],['Restore','git'],['Pull request','github'],
 ['Issue','github'],['Star','github'],['Actions','github'],['Fork','github'],['Works offline','git']];
const areas=[['git','Git'],['github','GitHub'],['both','Both']];
const milestones=['Keep a copy online','Tell Git and GitHub apart','Create an empty repository','Manage who has access','Tour the repository'];
const tour=[['count','How many commits are there?'],['latest','Find the most recent caption.'],['search.js','Find who last changed search.js.'],
 ['license','Find the repository license.'],['ssh','Copy the SSH clone URL.'],['settings','Find where you change visibility.']];
const recapTour=[['count','Find the commit count.'],['license','Find the license.'],['readme','Find the README.']];
const policy=['Only Ada and Sam should see the class project. Give Sam access.',
 'Everyone should be able to read the library. Keep write access with Ada.',
 'Keep the repository public and give Sam permission to push.'];
const example=()=>{
 const demo=historyDemo();
 const seed=createRepo(githubState(),{name:'notes-app',description:'Ada and Sam’s notes project',license:'MIT'}).repo;
 return {...seed,files:{...demo.commits.at(-1).snapshot,LICENSE:'MIT License'},commits:demo.commits,
   lastChanges:{'search.js':demo.commits.find(commit=>commit.msg==='Rename query param')}};
};
const setup=kind=>{
 const repo=kind==='tour'?example():kind==='visibility'?createRepo(githubState(),{name:'notes-app'}).repo:null;
 return {kind,github:githubState(),repo,copies:'local',tried:[],sorted:{},picked:null,round:0,tour:0,view:'Code',code:false,change:false,clipboard:''};
};
const specs=[
 ['overview','Try both copy modes. Spill coffee and try giving Sam the code in each mode.','You tested what happens with both copy strategies.',s=>s.tried.length===4,
  'Which two problems can GitHub help solve?',['Sharing the project and keeping a separate copy','Fixing every bug and replacing Git'],0],
 ['sort','Sort ten actions into Git, GitHub, or Both.','All ten actions are sorted.',s=>Object.keys(s.sorted).length===10,
  'Can you make a commit with no internet?',['No, commits need GitHub','Yes, Git runs locally'],1],
 ['create','Ada has eight local commits. Create notes-app with a description and no starter files.','The empty repository is ready for Ada’s existing history.',s=>s.repo?.name==='notes-app'&&!!s.repo.description&&s.repo.commits.length===0,
  'When should you leave the README unchecked?',['When pushing an existing local history','When you want a separate starter commit'],0],
 ['visibility','Open Settings and adjust access for each of the three scenarios.','All three access rules match the scenarios.',s=>s.round===3,
  'Can a stranger push directly to a public repository?',['Yes, public means everyone can push','No, they still need write access'],1],
 ['tour','Follow the prompts to find six things on the repository page.','You found all six repository details.',s=>s.tour===6,
  'Where can you find who last changed a file?',['Open its latest change from the file list','Look at the star count'],0],
 ['recap','Create a private recipes repo with README and MIT. Invite Sam, then complete the tour.','Recipes is ready, Sam has access, and you completed the tour.',s=>s.repo?.name==='recipes'&&s.repo.visibility==='private'&&s.repo.license==='MIT'&&s.repo.files['README.md']&&canPush('sam',s.repo)&&s.tour===3,
  'What does a pending invite mean?',['Sam already has write access','Sam needs to accept before he gets access'],1],
];
export const githubTasks=specs.map(([kind,hint,success,goal,question,options,answer])=>({
 kind:'github-'+kind,start:()=>setup(kind),hint,success,goal:s=>!!goal(s),check:{question,options,answer},
}));

const form = ()=>`<form class="github-form" data-github-form="create">
 <h3>Create a new repository</h3><label>Repository name <input name="name" required autocomplete="off"></label>
 <p data-normalized aria-live="polite"></p>
 <label>Description <input name="description"></label>
 <label>Visibility <select name="visibility" aria-label="Visibility"><option value="public">Public</option><option value="private">Private</option></select></label>
 <fieldset><legend>Initialize this repository</legend>
 <label><input name="readme" type="checkbox"> Add a README file</label>
 <label>Add .gitignore <select name="gitignoreTemplate" aria-label="Add .gitignore"><option value="">None</option><option>Node</option></select></label>
 <label>Add license <select name="license" aria-label="Add license"><option value="">None</option><option>MIT</option></select></label>
 </fieldset><p data-starter-warning role="status" hidden>Starter files add a commit that Ada’s local history does not have. A normal first push would be rejected.</p>
 <button class="btn btn--primary btn--sm" type="submit">Create repository</button></form>`;
const mini=(s,body)=>`<section class="github-window" aria-label="Simplified GitHub view"><header><strong>Simplified GitHub view</strong>
 <span>github.com/${s.repo?e(s.repo.owner+'/'+s.repo.name):'new'}</span><small>Offline simulation</small></header><div class="github-window__body">${body}</div></section>`;
const matrix=repo=>`<table class="github-matrix"><thead><tr><th>Person</th><th>See</th><th>Push</th></tr></thead><tbody>
 ${[['ada','Ada'],['sam','Sam'],['guest','Stranger']].map(([key,label])=>`<tr><th>${label}</th><td>${canSee(key,repo)?'✓ Yes':'— No'}</td><td>${canPush(key,repo)?'✓ Yes':'— No'}</td></tr>`).join('')}</tbody></table>`;
const hotspot=(id,label)=>btn('tour-'+id,label);

export function githubControls(s,completed=[]) {
 const checklist=`<ol class="undo-board" aria-label="Launch checklist">${milestones.map((name,i)=>`<li data-fixed="${Boolean(completed[i])}">${completed[i]?'✓ ':''}${name}<small>${completed[i]?'Complete':'Open'}</small></li>`).join('')}</ol>`;
 if(s.kind==='overview') return checklist+btn('local','Laptop only',s.copies==='local')+btn('cloud','Laptop + GitHub',s.copies==='cloud')+
  btn('spill','Spill coffee')+btn('sam','Sam needs the code')+`<p role="status">${s.tried.length} of 4 tests run. ${e(s.last??'')}</p>`;
 if(s.kind==='sort') return checklist+`<div class="undo-map"><div class="undo-map__cards" role="group" aria-label="Actions">
   ${cards.map(([name],i)=>`<button type="button" class="btn btn--sm" data-action="gh-pick-${i}" data-undo-card="${i}" draggable="true" aria-pressed="${s.picked===i}" ${s.sorted[i]?'disabled':''}>${s.sorted[i]?'✓ ':''}${name}</button>`).join('')}</div>
   <div class="undo-map__targets" role="group" aria-label="Sort actions">${areas.map(([key,label])=>`<button type="button" class="btn btn--sm" data-action="gh-place-${key}" data-undo-target="${key}">${label}</button>`).join('')}</div></div>`;
 if(!s.repo) return checklist+mini(s,form());
 const repo=s.repo,page=repoPage(repo,'ada');
 const questions=s.kind==='tour'?tour:s.kind==='recap'?recapTour:[];
 const next=questions[s.tour];
 const tabs=page.tabs.map(name=>btn('tab-'+name,name,s.view===name)).join('');
 const settings=s.view==='Settings'? `<h3>Settings</h3><div class="github-tabs">${btn('general','General')}${btn('people','Collaborators')}</div>
  ${s.section==='people'?`<h4>Collaborators</h4><p>${repo.collaborators.sam==='accepted'?'Sam has write access.':repo.collaborators.sam==='pending'?'Sam’s invitation is pending.':'No collaborators added.'}</p>
    ${!repo.collaborators.sam?btn('invite','Add people · Sam'):repo.collaborators.sam==='pending'?btn('accept','Sam accepts invitation'):''}`:
  `<h4>Danger Zone</h4>${btn('change','Change repository visibility')}
    ${s.change?`<form class="github-form" data-github-form="visibility"><label>New visibility <select name="visibility" aria-label="New visibility"><option>private</option><option>public</option></select></label>
    <label>Type ${e(repo.name)} to confirm <input name="confirmName" required></label>
    <button class="btn btn--sm" type="submit">Change visibility</button>${btn('cancel','Cancel')}</form>`:''}`}`:'';
 const code=s.view==='Code'?`<div class="github-tabs"><span aria-label="Default branch">⎇ ${e(page.branch)}</span>
  ${hotspot('latest',page.latest?.msg??'No commits yet')}${hotspot('count',page.count+' commits')}${btn('code','Clone URLs',s.code)}</div>
  ${s.code?`<dl class="github-clone"><dt>HTTPS</dt><dd><code>${e(page.https)}</code></dd><dt>SSH</dt><dd><code>${e(page.ssh)}</code> ${hotspot('ssh','Copy SSH URL')}</dd></dl>`:''}
  ${page.files.length?`<ul class="github-file-list">${page.files.map(file=>`<li>${hotspot(file.name,file.name)} <span>${e(file.caption??'Included by Ada')}</span></li>`).join('')}</ul>`:
    `<div class="github-quick"><h3>Quick setup</h3>${page.setup.map(item=>`<details><summary>${e(item.heading)}</summary><pre>${e(item.lines.join('\n'))}</pre></details>`).join('')}</div>`}
  <div class="github-about"><h4>About</h4><p>${e(repo.description||'No description provided.')}</p>${hotspot('license',repo.license??'No license')} · ${repo.stars} stars</div>
  ${repo.files['README.md']?`<section><h4>${hotspot('readme','README')}</h4><pre>${e(repo.files['README.md'])}</pre></section>`:''}`:'';
 const context=s.kind==='visibility'&&s.round<3 ? `<p><strong>Scenario ${s.round+1} of 3</strong> · ${policy[s.round]}</p>`:
   next?`<p><strong>Stop ${s.tour+1} of ${questions.length}</strong> · ${next[1]}</p>`:'';
 return checklist+mini(s,context+`<p class="github-repo-title"><strong>${e(repo.owner+'/'+repo.name)}</strong> <span>${e(repo.visibility)}</span></p>
  <div class="github-tabs" role="group" aria-label="Repository tabs">${tabs}</div>${settings||code||
   `<p>${e(s.view)} is outside this exercise. Use Code or Settings to continue.</p>`}
  ${['visibility','recap'].includes(s.kind)?matrix(repo):''}
  ${s.kind==='visibility'&&s.round<3?btn('verify','Check access'):''}${s.clipboard?`<p role="status">SSH clone URL: <code>${e(s.clipboard)}</code></p>`:''}
  ${s.kind==='create'&&(repo.commits.length||repo.name!=='notes-app'||!repo.description)||s.kind==='recap'&&(repo.name!=='recipes'||repo.license!=='MIT'||!repo.files['README.md'])?btn('retry','Try a fresh repository'):''}`);
}

export function githubAction(s,id,fields) {
 const reply=(state=s,text='')=>({state,text});
 if(id==='local'||id==='cloud') return reply({...s,copies:id},id==='local'?'Only the laptop has a copy.':'The laptop and cloud both have a copy.');
 if(id==='spill'||id==='sam'){
  const text=s.copies==='cloud'?(id==='spill'?'The laptop failed. The cloud copy remains.':'Sam can get the shared copy.'):
   (id==='spill'?'The laptop failed with the only copy.':'Sam has no shared copy to read.');
  return reply({...s,last:text,tried:[...new Set([...s.tried,s.copies+':'+id])]},text);
 }
 if(id.startsWith('pick-')) return reply({...s,picked:Number(id.slice(5))},'Choose a category.');
 if(id.startsWith('place-')){
  const type=id.slice(6),card=cards[s.picked];
  if(!card) return reply(s,'Select an action first.');
  if(card[1]!==type) return reply(s,card[0]+': check whether it runs locally, on GitHub, or in both places.');
  return reply({...s,sorted:{...s.sorted,[s.picked]:type},picked:null},'Correct.');
 }
 if(id==='create'){
  const out=createRepo(s.github,fields);
  return reply(out.ok?{...s,github:out.state,repo:out.repo}:s,out.message);
 }
 if(id==='retry') return reply(setup(s.kind),'A fresh simulator is ready.');
 if(id.startsWith('tab-')){
  const view=id.slice(4);
  const found=view==='Settings'&&s.kind==='tour'&&tour[s.tour]?.[0]==='settings';
  return reply({...s,view,tour:found?s.tour+1:s.tour},found?'Settings is where visibility changes.':view+' opened.');
 }
 if(['general','people'].includes(id)) return reply({...s,section:id},id==='general'?'General settings.':'Collaborator access.');
 if(id==='change'||id==='cancel') return reply({...s,change:id==='change'},id==='change'?'Confirm by typing the repository name.':'Visibility unchanged.');
 if(id==='visibility'){
  if(fields.confirmName!==s.repo.name) return reply(s,'Type the exact repository name.');
  const repo=visibility(s.repo,fields.visibility,fields.confirmName);
  return reply({...s,repo,change:false},'Repository visibility is now '+repo.visibility+'.');
 }
 if(id==='invite'||id==='accept') return reply({...s,repo:(id==='invite'?invite:accept)(s.repo,'sam')},id==='invite'?'Sam’s invitation is pending.':'Sam accepted the invitation.');
 if(id==='verify'){
  const repo=s.repo;
  const correct=[repo.visibility==='private'&&canPush('sam',repo),repo.visibility==='public'&&!canPush('sam',repo),
   repo.visibility==='public'&&canPush('sam',repo)][s.round];
  if(!correct) return reply(s,'Review the access table, then check again.');
  const next={...s,round:s.round+1,view:'Code',section:'general',change:false};
  if(s.round===0) next.repo={...repo,collaborators:{}};
  return reply(next,'Access matches the scenario.');
 }
 if(id==='code') return reply({...s,code:!s.code},'HTTPS and SSH are available.');
 if(id.startsWith('tour-')){
  const key=id.slice(5),sequence=s.kind==='recap'?recapTour:s.kind==='tour'?tour:[];
  const answers={count:s.repo.commits.length+' commits',latest:s.repo.commits.at(-1)?.msg,
   'search.js':(repoPage(s.repo,'ada').files.find(file=>file.name==='search.js')?.author??'Unknown author')+' last changed search.js.',license:s.repo.license?'License: '+s.repo.license:'No license',
   ssh:'SSH URL ready to copy.',readme:'README found.'};
  const clipboard=key==='ssh'?repoPage(s.repo,'ada').ssh:s.clipboard;
  return reply({...s,clipboard,tour:sequence[s.tour]?.[0]===key?s.tour+1:s.tour},
   sequence[s.tour]?.[0]===key?answers[key]:'Follow the current tour prompt. '+(answers[key]??''));
 }
 return reply();
}

export const githubScenes={overview:['laptop','online','sam'],sort:['toolbox','online'],create:['browser','starter','online'],
 visibility:['window','lock','guest'],tour:['browser','hotspot','online'],recap:['checklist','online','sam']};
export function githubPicture(s) {
 const show=githubScenes[s.kind],badges={};
 if(s.kind==='overview'&&s.last) badges[s.copies==='cloud'?'online':'laptop']={text:s.copies==='cloud'?'Cloud copy available':'Only local copy',tone:s.copies==='cloud'?'green':'red'};
 if(s.repo&&show.includes('online')) badges.online={text:s.repo.name,tone:'green'};
 if(s.repo&&show.includes('lock')) badges.lock={text:s.repo.visibility==='private'?'Private':'Private option',tone:'green'};
 if(s.repo&&show.includes('guest')) badges.guest={text:canPush('sam',s.repo)?'Sam has access':'Ada only can push',tone:'green'};
 return {show,badges,edges:[],states:{},stamp:[],say:[],items:[],ghost:[]};
}

export function updateRepoForm(form, warn) {
  const fields=new FormData(form);
  const name=normalizeRepo(fields.get('name'));
  form.querySelector('[data-normalized]').textContent=name?'Your new repository will be created as '+name+'.':'';
  form.querySelector('[data-starter-warning]').hidden=!warn||!(fields.has('readme')||fields.get('license')||fields.get('gitignoreTemplate'));
}

export function mountGithubLab(container) {
  const instructions=container.querySelector('.practice-steps');
  if(!instructions) return;
  const exercise=document.createElement('section');
  exercise.className='git-try';
  instructions.before(exercise);
  let state=setup('lab');
  function draw(text='',focus) {
    exercise.innerHTML=githubControls(state)+`<p role="status">${e(text)}</p>`;
    if(focus) (exercise.querySelector(`[data-action="${CSS.escape('gh-'+focus)}"]`) ??
      exercise.querySelector('input,.github-tabs button'))?.focus({preventScroll:true});
  }
  const update=(id,fields)=>{
    const out=githubAction(state,id,fields);
    state=out.state;
    if(id==='tour-ssh'&&state.clipboard) navigator.clipboard?.writeText(state.clipboard).catch(()=>{});
    draw(out.text,id);
  };
  exercise.addEventListener('input',event=>{
    if(event.target.form?.dataset.githubForm==='create') updateRepoForm(event.target.form,false);
  });
  exercise.addEventListener('submit',event=>{
    const id=event.target.dataset.githubForm;
    if(!id) return;
    event.preventDefault();
    update(id,Object.fromEntries(new FormData(event.target)));
  });
  exercise.addEventListener('click',event=>{
    const id=event.target.closest('[data-action]')?.dataset.action;
    if(id?.startsWith('gh-')) update(id.slice(3));
  });
  draw();
}
