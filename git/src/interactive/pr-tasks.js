import { mergeBlock, mergeMethods, prAction, prStart, reviewLines } from '../sim/pr-sim.js';

const sequence=['Push branch','Open pull request','Review changes','Run checks','Merge','Delete branch'];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const btn=(id,label,value='')=>`<button type="button" class="btn btn--sm" data-action="pr-${id}" data-file="${esc(value)}">${esc(label)}</button>`;
const form=(id,fields,label)=>`<form data-pr-form="${id}">${fields}<button class="btn btn--sm">${label}</button></form>`;
const choose=(name,label,choices)=>`<fieldset class="pr-options"><legend>${esc(label)}</legend>${choices.map(([value,text])=>
 `<label><input type="radio" name="${name}" value="${esc(value)}" required> ${esc(text)}</label>`).join('')}</fieldset>`;
const pairs=values=>values.map(value=>[value,value]);
const field=(name,label,placeholder='')=>`<label>${label}<input name="${name}" required maxlength="72" placeholder="${esc(placeholder)}"></label>`;
const reviewChoice=['Comment','Approve','Request changes'];
const issues=['empty','limit'];
const live=s=>s.pr?.state==='open';
const approved=s=>s.pr?.reviews.some(r=>r.status==='Approve'&&r.actor==='sam');
const linked=s=>s.pr?.linkedIssues.includes(s.issue.number);
const cleaned=s=>s.pr?.state==='merged'&&s.issue.closed&&!s.remoteBranch&&!s.localBranch&&s.localMain===s.mainId;
const specs=[
 ['Order the workflow and match each role to its job.',s=>s.ordered,'Is a pull request a Git command?','No. It is a repository hosting feature.','Yes. It is the same as git pull.'],
 ['Push your branch. Open a pull request into main and use a closing keyword for issue #12.',s=>live(s)&&linked(s),'Which phrase can close issue #12 on merge?','Fixes #12','See #12'],
 ['Create a draft. Try merging it, publish more commits, and mark it ready.',s=>live(s)&&s.draftBlocked&&s.pr.commits.length===3,'What happens when you push another commit?','The existing pull request updates.','You need a new pull request.'],
 ['Review as Sam. Flag both faulty lines, suggest a fix, then apply it as Ada and re-review.',s=>approved(s)&&s.requested&&s.emptyFixed&&s.fixed&&issues.every(id=>s.pr.comments.some(c=>c.line===id)),'Which review should you submit for a blocker?','Request changes','Approve'],
 ['Read the failing log. Identify the required blocker, fix it, and wait for checks to finish.',s=>s.diagnosed&&s.fixed&&!mergeBlock(s),'Can a required check be pending at merge?','No. It must pass under these rules.','Yes. Only failed checks matter.'],
 ['Match each team’s history policy, then update main and safely delete the squash-merged branch.',s=>s.cases.length===3&&cleaned(s),'Why can -d refuse after squash?','The original commits are outside main’s ancestry.','Squash removes main.'],
 ['Ship issue #15 through review, a failing test, squash merge and local cleanup.',s=>cleaned(s)&&s.requested&&s.sawFailure&&s.pr.mergeMethod==='squash','What should you verify after a squash merge?','The issue is closed and main contains the change.','The old commit IDs are unchanged.'],
];
const fieldsFor=s=>({base:'main',head:s.branch,title:s.exercise===6?'Sort notes by date':'Add title search',body:'Closes #'+s.issue.number});
const via=(s,id,fields)=>prAction(s,id,fields).state;
function prepped(s){
 s=via(s,'push');
 s=via(s,'open',fieldsFor(s));
 return s;
}
const success=s=>via(via(via(s,'fix'),'checks'),'review',{status:'Approve'});
function start(i){
 let s=prStart(i);
 if(i===3||i===4)s=prepped(s);
 if(i===3)s={...s,role:'sam'};
 if(i===4)s=via(via(s,'review',{status:'Approve'}),'checks');
 if(i===5)s=success(prepped(via(s,'push')));
 return s;
}
export const prTasks=specs.map(([hint,goal,question,correct,wrong],i)=>({
 kind:'pr-'+i,start:()=>start(i),hint,goal,success:'Pull request exercise verified.',
 check:{question,options:i%2?[wrong,correct]:[correct,wrong],answer:i%2},
}));

export const prMetrics=s=>({
 tracker:s.pr?.state==='merged'?'Merged':s.pr?.state==='draft'?'Draft':s.pr?.state==='closed'?'Closed':s.pr?s.pr.reviews.some(r=>r.status==='Request changes')?'Changes requested':mergeBlock(s)||'Mergeable':'Not opened',
 commits:s.pr?.commits.length??s.commits.length,
 issue:'#'+s.issue.number+' · '+(s.issue.closed?'Closed':'Open'),
});
function openingForm(s,draft){
 return form(draft?'open-draft':'open',
  choose('base','Base · destination',pairs(['main',s.branch]))+choose('head','Compare · source',pairs([s.branch,'main']))+
  field('title','Title','Add title search')+field('what','What changed?')+field('why','Why does it matter?')+
  `<label>How to test <textarea name="test" required maxlength="300" rows="2"></textarea></label>`+
  `<label>Screenshots or notes (optional) <input name="screenshots" maxlength="200"></label>`+field('issue','Issue reference','Closes #'+s.issue.number),draft?'Create draft pull request':'Create pull request');
}
const reviewForm=()=>form('review',choose('status','Review action',pairs(reviewChoice)),'Submit review');
const mergeForm=s=>form('merge',choose('method','Merge method',Object.entries(mergeMethods).filter(([method])=>s.methods.includes(method))),'Merge pull request');
const cleanup=s=>btn('delete-branch','Delete branch')+btn('cleanup','git switch main','switch')+
 btn('cleanup','git pull','pull')+btn('cleanup','git branch -d '+s.branch,'delete')+
 (s.deleteRefused?btn('cleanup','git branch -D '+s.branch,'force'):'');
function reviewControls(s){
 const p=s.pr;
 const role=s.role==='ada'?'Ada · author':'Sam · reviewer';
 const switcher=`<div class="pr-role"><strong>${role}</strong>${s.role==='ada'?btn('role','Review as Sam','sam'):btn('role','Edit as Ada','ada')}</div>`;
 if(s.role==='ada')return switcher+
  (p.suggestions.some(item=>!item.applied)?btn('commit-suggestion','Commit suggestion'):'')+
  btn('fix','Push the result-limit fix');
 const diff=`<fieldset class="pr-diff"><legend>Files changed (${p.filesChanged}) · Select a line</legend>
  ${reviewLines.map(line=>`<label class="pr-diff__line">
    <input type="radio" name="line" value="${line.id}" required>
    <span>${line.file} · ${line.number}</span>
    <code>${line.id==='context'?'  ':'+ '}${esc(s.files[line.id])}</code>
  </label>`).join('')}
 </fieldset>`;
 const log=p.comments.length?`<ul class="pr-review-log">${p.comments.map(c=>`<li>${esc(reviewLines.find(l=>l.id===c.line).file)} · ${esc(c.body)}</li>`).join('')}</ul>`:'';
 return switcher+`<form data-pr-form="line-review">
  ${diff}${field('body','Review note')}
  <label>Replacement line (for suggestions) <input name="replacement" maxlength="72"></label>
  <div class="pr-review-actions"><button class="btn btn--sm" value="comment">Comment</button>
   <button class="btn btn--sm" value="suggest">Add a suggestion</button></div>
 </form>`+log+reviewForm();
}
function checkControls(s){
 return `<ul class="pr-checks">${s.pr.checks.map(c=>`<li><strong>${c.name}</strong> <small>${c.required?'Required':'Optional'}</small> · ${c.status==='completed'?(c.conclusion==='success'?'✓ Passed':'✗ Failed'):'● Pending'}</li>`).join('')}</ul>`+
  `<details><summary>Details · test log</summary><pre>${s.fixed?'PASS search.test.js':'FAIL search.test.js\nexpected 2 results, got 3'}</pre></details>`+
  form('diagnose',choose('blocker','Blocking check',pairs(['Test','Preview','None']))+
   choose('cause','Cause',pairs(['Exclusive slice end is one too high','Preview failed','Build could not run'])),'Check diagnosis')+
  (s.diagnosed?btn('fix','Push the result-limit fix'):'')+btn('checks','Run pending checks');
}

export function prControls(s){
 const p=s.pr,i=s.exercise;
 const title=`<div class="pr-status"><strong>Simplified GitHub view · wording may vary</strong><span>${esc(s.repo)} · #${p?.number??(i===6?17:14)} · ${esc(prMetrics(s).tracker)}</span>
 ${p?`<span>${esc(p.head)} → ${esc(p.base)} · Commits (${p.commits.length}) · Files changed (${p.filesChanged})</span>`:''}</div>`;
 let body='';
 if(i===0){
  const cards=`<div class="pr-sort-cards" aria-label="Drag workflow cards">${sequence.map((label,i)=>`<span draggable="true" data-pr-card="${i}">${label}</span>`).join('')}</div>`;
  const slots=sequence.map((_,i)=>`<div class="pr-sort-slot" data-pr-slot="${i}"><label>Position ${i+1}<input name="step${i}" list="pr-workflow-actions" required placeholder="Choose a step"></label></div>`).join('');
  const options=`<datalist id="pr-workflow-actions">${sequence.map(label=>`<option value="${label}"></option>`).join('')}</datalist>`;
  body=form('order',cards+options+slots+
   ['Author','Reviewer','CI'].map(role=>choose(role,role,pairs(['Push the feature','Review the diff','Run checks']))).join(''),'Check workflow');
 }else if(i===1||i===2){
  if(!p)body=s.remoteBranch?openingForm(s,i===2):btn('push','git push -u origin '+s.branch);
  else if(i===2){
   body=(p.commits.length<3?btn('push','Commit and push next change'):'')+
    (p.state==='draft'?btn('merge','Try to merge draft','merge')+btn('ready','Ready for review'):btn('draft','Convert to draft'));
  }else body=`<p>${esc(p.title)} · ${linked(s)?'Closes #'+s.issue.number:'Issue is not linked to the default-branch merge.'}</p>`;
 }else if(i===3)body=reviewControls(s);
 else if(i===4)body=checkControls(s);
 else if(i===5){
  const names=['Keep every step and record the join','Keep one tidy commit per feature','Keep each commit on a linear history'];
  body=s.cases.length<3?(s.previewRail?.length?`<ol class="pr-rail" aria-label="Resulting commit history">${s.previewRail.map(c=>`<li><code>${c.id}</code> ${esc(c.message.split('\n')[0])}</li>`).join('')}</ol>`:'')+
   form('case',choose('method',names[s.cases.length],Object.entries(mergeMethods)),'Apply method'):
   (s.rail.length?`<ol class="pr-rail">${s.rail.map(c=>`<li><code>${c.id}</code> ${esc(c.message.split('\n')[0])}</li>`).join('')}</ol>`:'')+cleanup(s);
 }else if(!p)body=s.remoteBranch?openingForm(s,false):btn('push','git push -u origin '+s.branch);
 else if(p.state==='merged')body=cleanup(s);
 else body=reviewForm()+btn('checks','Run pending checks')+(s.requested&&s.sawFailure?btn('fix','Push the result-limit fix'):'')+
  (mergeBlock(s)?`<p>${esc(mergeBlock(s))}</p>`:mergeForm(s));
 return title+body;
}

export function exercisePR(s,id,value){
 const result=(state,text,ok=true,output=[])=>({state,text,ok,output});
 const reject=text=>result(s,text,false);
 const i=s.exercise;
 if(i===3&&id==='role'){
  if(!['ada','sam'].includes(value))return reject('Choose the author or reviewer.');
  return result({...s,role:value},value==='ada'?'Editing as Ada.':'Reviewing as Sam.');
 }
 if(i===3&&['review','suggest','comment'].includes(id)&&s.role!=='sam')return reject('Switch to Sam to review.');
 if(i===3&&['fix','commit-suggestion'].includes(id)&&s.role!=='ada')return reject('Switch to Ada to change the branch.');
 if(id==='order'){
  const right=sequence.every((item,j)=>value['step'+j]===item)&&value.Author==='Push the feature'&&
   value.Reviewer==='Review the diff'&&value.CI==='Run checks';
  return right?result({...s,ordered:true},'Workflow and roles match.'):reject('Check the order and which role owns each action.');
 }
 if(id==='open'||id==='open-draft'){
  if(value.base!=='main'||value.head!==s.branch)return reject('Choose main as the base and '+s.branch+' as compare.');
  if(!/^(?:add|fix|update|implement|improve|sort|document|test|enable)\b/i.test(value.title?.trim()??'')||value.title.length>72)return reject('Start the title with a verb and keep it within 72 characters.');
  if(![value.what,value.why,value.test].every(text=>text?.trim()))return reject('Fill in What, Why, and How to test.');
  const open=prAction(s,'open',{...value,draft:id==='open-draft',body:`What: ${value.what}\nWhy: ${value.why}\nHow to test: ${value.test}\n${value.screenshots?.trim()?'Screenshots: '+value.screenshots.trim()+'\n':''}${value.issue}`});
  if(open.ok&&!linked(open.state))return reject('Use a closing keyword such as Closes #'+s.issue.number+'. A related reference does not close it.');
  return result(open.state,open.text,open.ok);
 }
 if(id==='diagnose'){
  if(value.blocker!=='Test'||value.cause!=='Exclusive slice end is one too high')return reject('Read the test log. Preview is optional and is not the blocker.');
  return result({...s,diagnosed:true},'The required test found the off-by-one error.');
 }
 if(id==='case'){
  const expected=['merge','squash','rebase'][s.cases.length];
  if(value.method!==expected)return reject('That history shape does not match the team policy.');
  const chosen=prAction(s,'merge',value);
  if(!chosen.ok)return reject(chosen.text);
  const cases=[...s.cases,value.method];
  const saved=s.cases.length===1?chosen.state:s.squashState;
  const next=cases.length===3?saved:{...s,previewRail:chosen.state.rail,previewMethod:value.method};
  return result({...next,cases,squashState:cases.length===3?undefined:saved},chosen.text,true,chosen.state.rail.map(c=>c.id+' '+c.message));
 }
 if(id==='review'&&value.status==='Approve'&&((i===3&&(!s.emptyFixed||!s.fixed||!s.requested||
  !issues.every(line=>s.pr.comments.some(c=>c.line===line))))||(i===6&&(!s.requested||!s.fixed))))
  return reject('Resolve the findings and review the updated changes before approving.');
 if(id==='fix'&&i===3&&!s.pr.comments.some(c=>c.line==='limit'))return reject('Anchor a review comment to the faulty slice line first.');
 if(id==='merge'&&i===6&&value.method!=='squash')return reject('This team uses squash so each feature lands as one commit.');
 const command=id==='cleanup'?{command:value}:id==='merge'&&typeof value==='string'?{method:value}:value;
 const action=prAction(s,id,command);
 let next=action.state;
 if(id==='merge'&&s.pr?.state==='draft'&&!action.ok)next={...next,draftBlocked:true};
 if(id==='review'&&value.status==='Request changes'&&action.ok)next={...next,requested:true};
 if(id==='checks'&&action.ok&&next.pr.checks.some(c=>c.required&&c.conclusion==='failure'))next={...next,sawFailure:true};
 if(id==='cleanup'&&value==='delete'&&action.text.includes('not fully merged'))next={...next,deleteRefused:true};
 const lines=id==='cleanup'?['$ '+({switch:'git switch main',pull:'git pull',delete:'git branch -d '+s.branch,force:'git branch -D '+s.branch}[value]),...action.text.split('\n')]:[];
 return result(next,action.text,action.ok,lines);
}
