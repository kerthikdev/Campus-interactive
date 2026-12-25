import { forkRun,forkStart,forkCounts,issues,feature,original,ownerFork,upstreamURL,forkURL } from '../sim/fork-sim.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const button=(label,cmd)=>`<button type="button" class="btn btn--sm" data-action="fork-command" data-file="${esc(cmd)}">${esc(label)}</button>`;
const choices=(name,label,options)=>`<label>${esc(label)}<select name="${name}" required><option value="">Choose…</option>${options.map(value=>`<option>${esc(value)}</option>`).join('')}</select></label>`;
const form=(id,body,label)=>`<form data-fork-form="${id}">${body}<button class="btn btn--sm">${label}</button></form>`;
const input=(name,label,value='')=>`<label>${label}<input name="${name}" required maxlength="160" value="${esc(value)}"></label>`;
const equal=(a,b)=>!!a&&!!b&&a.at(-1)===b.at(-1);
const synced=s=>equal(s.fork,s.upstream);
const clean=s=>s.closed&&synced(s)&&equal(s.local,s.upstream)&&!s.work&&!s.remoteWork;
const ask=[
 ['Map the six transfers between Lin’s project, your fork and your laptop.',s=>s.mapped,'Why was the direct push denied?','Ada lacks write access.','Ada needs a different Git command.'],
 ['Sort the six statements. Create the fork, then clone the right URL.',s=>s.sorted&&s.origin===forkURL,'Where does a fork get created?','On the hosting service.','On your laptop.'],
 ['Add upstream. Fix a typo if needed, then inspect both remotes.',s=>s.inspected&&s.origin===forkURL&&s.remote===upstreamURL,'Where do you push your feature branch?','origin, your fork.','upstream, Lin’s project.'],
 ['Start a feature from your old fork main. Sync main, merge it into your feature, then publish.',s=>synced(s)&&s.signed&&s.remoteWork&&s.upstream.every(id=>s.remoteWork.includes(id)),'Does the fork update by itself?','No. Sync it explicitly.','Yes, whenever upstream changes.'],
 ['Publish an issue #48 fix. Open the PR, address Lin’s review, and clean both copies.',clean,'Which repository is the PR head?','Ada’s fork.','The original repository.'],
 ['Read the contribution guide, claim an available issue with a plan, and identify private reporting.',s=>s.claimed&&s.guide&&s.security,'Where should a vulnerability go?','The project’s private reporting channel.','A public issue.'],
 ['Ship issue #57. Catch Lin’s new commits, sign off, address review and clean up.',s=>clean(s)&&s.upstream.length>=4,'What should you branch from?','The latest fetched upstream main.','Any old fork snapshot.'],
];
export const forkTasks=ask.map(([hint,goal,question,correct,wrong],i)=>({
 kind:'fork-'+i,start:()=>forkStart(i),hint,goal,success:'Contribution exercise verified.',
 check:{question,options:i%2?[wrong,correct]:[correct,wrong],answer:i%2},
}));
const transfers=['Upstream → fork','Fork → laptop','Laptop → upstream','Upstream → laptop','Laptop → fork','Fork → upstream'];
const transferLabels=['Create the server copy','Clone the repository','Register the upstream address','Fetch upstream commits','Push your feature','Open the cross-fork PR'];
const statements=['Created on the hosting service','Created in a local folder','Preserves commit history','Has a parent link on GitHub','Creates origin in local Git','Can hold branches and commits'];
const categories=['Fork','Clone','Both','Fork','Clone','Both'];
export const forkMetrics=s=>({
 map:s.pr?.state==='merged'?'Merged upstream':s.pr?'PR #'+s.pr.number+' · Open':s.mirror?'Upstream fetched':s.remote?'Upstream connected':s.local?'Clone ready':s.fork?'Fork ready':'Original project',
 fork:s.fork?forkCounts(s).behind+' behind · '+forkCounts(s).ahead+' ahead':'No fork',
 branch:s.local?s.branch:'No clone',
});
export function forkControls(s){
 const i=s.exercise;
 const header='<div class="pr-status"><strong>Simplified GitHub view · wording may vary</strong><span>'+esc(original)+' → '+esc(ownerFork)+' → Ada’s laptop</span></div>';
 const git=cmd=>button(cmd,cmd);
 const upstreamAdd='git remote '+(s.remote?'set-url':'add')+' upstream ';
 const create=()=>form('create','<label><input type="checkbox" name="main" checked> Copy the main branch only</label>','Create fork');
 if(i===0){
  const cards=`<div class="pr-sort-cards" aria-label="Drag route cards">${[2,0,4,1,5,3].map(j=>`<span draggable="true" data-fork-card="${j}">${transfers[j]}</span>`).join('')}</div>`;
  const slots=transferLabels.map((label,j)=>`<div data-fork-slot>${choices('entry'+j,label,transfers)}</div>`).join('');
  return header+form('map',cards+slots,'Check contribution map');
 }
 if(i===1)return header+form('sort',statements.map((label,j)=>choices('entry'+j,label,['Fork','Clone','Both'])).join(''),'Check differences')+
  (!s.fork?create():git('git clone '+forkURL)+git('git clone '+upstreamURL)+(s.local?git('git remote -v'):''));
 if(i===2)return header+form('remote',input('url','Upstream URL'),'Save upstream')+
  git('git remote -v')+(s.remote?git('git remote set-url --push upstream no_push'):'');
 if(i===5)return header+`<details open><summary>Contributing guide</summary>
  <p>Read README, CONTRIBUTING.md, Code of conduct, License (MIT), and Security policy.</p>
  <p>Use a fix/ branch, run npm test, and sign off with git commit -s. Use private vulnerability reporting.</p></details>`+
  button('Filter good first issue','fork filter')+(s.filtered?`<ul>${issues.filter(issue=>issue.label==='good first issue').map(issue=>`<li>#${issue.id} · ${esc(issue.title)} · ${issue.closed?'Closed':issue.assigned?'Assigned to '+issue.assigned:'Unassigned'}</li>`).join('')}</ul>`:'')+
  form('guide',choices('test','Test command',['npm test','npm run build'])+choices('branch','Bug-fix branch prefix',['fix/','main'])+choices('sign','Sign-off needed?',['Yes','No']),'Check guide')+
  form('claim',choices('issue','Issue to claim',['48','52','57'])+input('plan','Claim comment with a plan'),'Post simulated comment')+
  form('security',choices('channel','Where should #60 go?',['Private security reporting','Public issue']),'Check reporting');
 if(!s.fork)return header+create();
 if(!s.local)return header+git('git clone '+forkURL);
 if(!s.remote)return header+git(upstreamAdd+upstreamURL);
 const branch='git switch -c '+s.feature+' upstream/main';
 const sync=git('git fetch upstream')+git('git switch main')+git('git merge upstream/main')+git('git push origin main')+
  button('Sync fork · Update branch','fork sync')+git('git pull');
 if(i===3){
  return header+sync+(!s.work?git(branch):git('git switch '+s.feature)+git('git commit -s -m "Document heading fix"')+git('git merge main')+git('git push origin '+s.feature));
 }
 if(s.closed)return header+sync+git('git push origin --delete '+s.feature)+git('git branch -d '+s.feature)+git('git branch -D '+s.feature);
 if(i===6&&s.upstream.length===1)return header+button('Lin publishes two upstream commits','fork upstream-update');
 const prep=git('git fetch upstream')+(!s.work?git(branch):git('git commit -s -m "'+(s.pr?'Add regression test':'Fix issue #'+s.issue)+'"')+
   button('Run npm test','fork test')+git('git push -u origin '+s.feature));
 if(!s.pr){
  const compare=s.remoteWork?form('pr',choices('base','Base repository and branch',[original+':main',ownerFork+':'+s.feature])+
   choices('head','Head repository and branch',[ownerFork+':'+s.feature,original+':main'])+
   input('body','What changed and which issue closes?')+input('test','How to test')+
   '<label><input type="checkbox" name="allow" value="yes" checked> Allow edits by maintainers</label>','Compare across forks · Create pull request'):'';
  return header+prep+compare;
 }
 return header+`<p>PR #${s.pr.number} · ${s.pr.checks==='waiting'?'Checks awaiting approval':'Checks passed'}${s.pr.requested?' · Lin requested a regression test':''}</p>`+
  prep+button('Approve and run','fork run-checks')+button('Lin requests a test','fork review')+button('Squash and merge','fork merge');
}

export function exerciseFork(s,id,value){
 const reply=(state,message,ok=true)=>({state,output:[message],ok,command:''});
 const reject=message=>reply(s,message,false);
 if(id==='command')return forkRun(s,value);
 if(id==='create')return forkRun(s,'fork create',{mainOnly:value.main==='on'});
 if(id==='remote')return forkRun(s,'git remote '+(s.remote?'set-url':'add')+' upstream '+value.url.trim());
 if(id==='pr')return forkRun(s,'fork pr',value);
 if(id==='map'||id==='sort'){
  const correct=(id==='map'?transfers:categories).every((entry,i)=>value['entry'+i]===entry);
  return correct?reply({...s,[id==='map'?'mapped':'sorted']:true},'All six answers match.'):reject('Check where each operation starts and ends.');
 }
 if(id==='guide')return value.test==='npm test'&&value.branch==='fix/'&&value.sign==='Yes'?reply({...s,guide:true},'Contribution guide verified.'):reject('Read the branch, test, and sign-off requirements.');
 if(id==='claim')return s.filtered&&value.issue==='48'&&/#48\b/.test(value.plan)&&/\bplan\b/i.test(value.plan)&&value.plan.trim().length>=24?reply({...s,claimed:true},'Lin assigned issue #48 to Ada.'):reject('Choose the open unassigned issue and mention #48 and your plan.');
 if(id==='security')return value.channel==='Private security reporting'?reply({...s,security:true},'Use the private reporting channel.'):reject('Follow SECURITY.md and report privately.');
 return reject('Choose an exercise action.');
}
export const demoPR=s=>({base:original+':main',head:ownerFork+':'+s.feature,body:'Fixes #'+s.issue,test:'Run npm test',allow:'yes'});
