import { prMetrics,prTasks } from '../interactive/pr-tasks.js';
import { mergeMethods,prAction,prStart } from '../sim/pr-sim.js';
import { LEGEND,term } from './_kit.js';

const node=(kind,label,x,sub)=>({kind,label,sub,x:(x/29.44+2)/2,y:(2-x/29.44)/2});
const nodes={
 branch:node('branchFlag','Feature branch',-265),request:node('requestEnvelope','PR #14',0,'feature/search → main'),
 browser:node('githubWindow','Pull request form',-265),
 shipped:node('requestEnvelope','PR #14',265,'Merged into main'),
 squash:node('photo','Squash commit',265,'One new commit'),
 remote:node('syncBridge','Update local main',0),
 github:node('githubRooms','GitHub',265),desk:node('prDesk','Review desk',-265),
 issue:node('issueTicket','Issue #12',265,'Search notes by title'),draft:node('draftTent','Draft tent',-265),
 pin:node('commentPin','Line comment',0),suggest:node('suggestionCard','Suggested edit',265),
 stamps:node('reviewStamps','Review decision',265),checks:node('checkRobots','CI checks',0,'Build · Lint · Test'),
 gate:node('mergeGate','Merge gate',0),rail:node('historyRail','Main history',265),
 photo:node('twoParentPhoto','Merge commit',265),sortIssue:node('issueTicket','Issue #15',265,'Sort notes by date'),
};
const views={
 request:[['branch','request','github'],['Publish branch','Open request']],
 link:[['browser','request','issue'],['Describe change','Closes #12']],
 draft:[['draft','request','github'],['Draft PR','Same request']],
 comment:[['desk','pin','suggest'],['Anchor note','Suggest edit']],
 review:[['desk','pin','stamps'],['Read changes','Submit review']],
 checks:[['branch','checks','stamps'],['Run checks','Report result']],
 merge:[['desk','gate','rail'],['Approved change','Update main']],
 squash:[['desk','gate','squash'],['Combine changes','One commit']],
 join:[['desk','gate','photo'],['Approved change','Record two parents']],
 close:[['desk','gate','issue'],['Merge PR','Close issue']],
 recap:[['branch','remote','shipped'],['Update local main','Ship reviewed change']],
 ship:[['branch','remote','sortIssue'],['Update local main','Close issue']],
};
function picture(view,s,cargo='',ok=true){
 const [show,labels]=views[view];
 const tracker=prMetrics(s).tracker;
 const badge={
  'Some checks were not successful':'✗ Required test failed',
  'Required checks are pending':'● Checks pending',
  'This branch has conflicts that must be resolved':'✗ Merge conflict',
 }[tracker]??tracker;
 const edges=labels.map((label,i)=>({from:show[i],to:show[i+1],label,route:'straight'}));
 return {illustrated:true,syncLayout:true,show,edges,badges:{[show[2]]:{text:badge,tone:!ok||tracker==='Some checks were not successful'?'red':s.pr?.state==='merged'?'green':'amber'}},
  states:{},items:cargo?[{id:'pr-transfer',from:show[1],to:show[2],label:cargo,look:view==='merge'||view==='join'?'photo':'sheet',at:100,dur:1150}]:[],
  stamp:cargo?[{node:show[2],effect:ok?'pop':'shake'}]:[]};
}
export function prTryScene(s,action,ok){
 const i=s.exercise;
 const view=['request','link',s.pr?.state==='draft'?'draft':'request',action==='comment'||action==='suggest'?'comment':'review','checks',s.pr?.state==='merged'?'close':s.previewMethod==='merge'?'join':s.previewMethod==='squash'?'squash':'merge','ship'][i];
 return picture(view,s,action&&s.pr?'PR #'+s.pr.number:'',ok);
}
const act=(s,id,data)=>prAction(s,id,data).state;
const original=prStart(1),pushed=act(original,'push');
const open={base:'main',head:original.branch,title:'Add title search',body:'What: Add title search.\nWhy: Find notes faster.\nHow to test: search for a known title.\nCloses #12'};
const opened=act(pushed,'open',open);
const draft=act(pushed,'open',{...open,draft:true});
const draftMore=act(act(draft,'push'),'push',{message:'Document search'});
const commented=act(opened,'comment',{line:'empty',body:'What if the title is empty?'});
const suggested=act(commented,'suggest',{line:'empty',body:'Check trimmed title',replacement:'if (title.trim()) {'});
const requested=act(suggested,'review',{status:'Request changes'});
const applied=act(requested,'commit-suggestion');
const reviewFinished=act(act(act(applied,'fix'),'checks'),'review',{status:'Approve'});
const checksFail=act(act(opened,'review',{status:'Approve'}),'checks');
const fixed=act(checksFail,'fix');
const ready=act(fixed,'checks');
const three=act(act(pushed,'push'),'push',{message:'Document search'});
const threeReady=act(act(act(three,'open',open),'review',{status:'Approve'}),'checks');
const threePass={...threeReady,pr:{...threeReady.pr,checks:threeReady.pr.checks.map(c=>c.required?{...c,conclusion:'success'}:c)}};
const merged=act(ready,'merge',{method:'squash'});
const remoteDeleted=act(merged,'delete-branch');
const onMain=act(remoteDeleted,'cleanup',{command:'switch'});
const pulled=act(onMain,'cleanup',{command:'pull'});
const deletion=prAction(pulled,'cleanup',{command:'delete'});
const cleaned=prAction({...pulled,deleteRefused:!deletion.ok},'cleanup',{command:'force'});
const cleanupOutput=deletion.text;
function frame(view,label,caption,s,lines,cargo,ok){
 return {...picture(view,s,cargo,ok),beatLabel:label,caption,metrics:prMetrics(s),
  panels:[term([...lines,'# Simplified GitHub view · wording may vary.'],{title:'Pull request simulator'})]};
}
const rail=(method)=>{
 const s=act(threePass,'merge',{method});
 return frame(method==='merge'?'join':method==='squash'?'squash':'merge',mergeMethods[method],
  {merge:'A two-parent commit joins the feature to main.',squash:'One new commit contains the combined changes.',rebase:'Three commits replay with new IDs.'}[method],
  s,s.rail.map(c=>c.id+' '+c.message),'Saved commits');
};
const lessons=[
 ['Overview','Ask before you join main',['A pull request asks teammates to review and merge a branch.','Checks test the change before it lands.'],'A pull request is a hosting feature built on Git branches.',[
  frame('request','Publish the feature','Ada pushes the feature branch and opens a request.',opened,['$ git push -u origin feature/search','# PR #14 · Open'],'Pull request'),
  frame('review','Review the change','Sam approves after checking the diff and tests.',ready,['✓ Approve','✓ All required checks have passed'],'Approval'),
  frame('close','Merge and close','The merge lands on main and closes issue #12.',merged,['Merged · Pull request #14','Closed · Issue #12'],'Issue closed'),
 ]],
 ['Open PR','Explain the change',['Base is the destination. Compare is the branch with your changes.','Explain what changed, why it matters, and how to test.'],'Closes #12 links the issue when the base is the default branch.',[
  frame('request','Compare and pull request','The pushed feature can now be compared with main.',pushed,['$ git push -u origin feature/search','Compare & pull request'],'Feature commits'),
  frame('link','Send an open request','Ada describes the change and links issue #12.',act(three,'open',open),['Add title search',...open.body.split('\n'),'Open · Commits (3) · Files changed (2)'],'Issue reference'),
 ]],
 ['Draft PR','Share early, merge later',['A draft shares work while it is still in progress.','Mark it ready when reviewers can start.'],'Pushing updates the same pull request.',[
  frame('draft','Open a draft','PR #14 is visible, but its merge gate is locked.',draft,['Draft','Draft pull requests cannot be merged.'],'Draft request'),
  frame('draft','Update the draft','Two more commits arrive in the same pull request.',draftMore,['Draft · PR #14 · Commits (3)'],'Two commits'),
  frame('request','Ready for review','Sam can now review the open pull request.',act(draftMore,'ready'),['Ready for review','Open · PR #14'],'Review request'),
 ]],
 ['Review','Comment, suggest, and decide',['A line comment anchors feedback to a change.','Request changes when a bug must be fixed before merge.'],'A committed suggestion records the reviewer as co-author.',[
  frame('comment','Leave a line comment','Sam asks how the search handles an empty title.',commented,['search.js:8','What if the title is empty?'],'Line comment'),
  frame('review','Request changes','Sam requests a trimmed-title check. This protected branch blocks the merge until he approves.',requested,['Add a suggestion','+ if (title.trim()) {','Changes requested'],'Review decision',false),
  frame('comment','Commit suggestion','Ada applies the suggestion with Sam as co-author.',applied,applied.pr.commits.at(-1).message.split('\n'),'Suggestion commit'),
  frame('review','Approve the revision','Sam approves after reviewing the corrected changes.',reviewFinished,['✓ Approve'],'Approval'),
 ]],
 ['Status checks','Robots test every push',['Required checks must pass before this branch can merge.','A new push runs the checks against the new commit.'],'Optional failures can stay visible without blocking the merge.',[
  frame('checks','A test fails','Build passes. The required search test blocks merging.',checksFail,['✓ Build','✓ Lint','✗ Test · Some checks were not successful','FAIL search.test.js','expected 2 results, got 3'],'Test failure',false),
  frame('checks','Push the fix','The new commit starts another check run.',fixed,['● Lint in progress','● Test queued'],'New commit'),
  frame('checks','Required checks pass','The optional preview failure does not block this merge.',ready,['✓ Build','✓ Lint','✓ Test','✗ Preview · optional'],'Check results'),
 ]],
 ['Merge options','How commits land on main',['A merge commit joins tracks. Squash makes one commit. Rebase replays each commit.','Choose the history your team expects.'],'After squash, verify the merge before forcing branch deletion.',[
  rail('merge'),rail('squash'),rail('rebase'),
  frame('close','Update main and clean up','Issue #12 is closed. Verify the squash result before force-deleting the local branch.',cleaned.state,['Delete branch','$ git switch main','$ git pull','Fast-forward','$ git branch -d feature/search',cleanupOutput,'# Verify the squash commit on main first.','$ git branch -D feature/search',cleaned.text],'Issue closed'),
 ]],
 ['Recap','The pull request routine',['Push your branch, explain the change, and ask for review.','Fix findings, rerun checks, then merge and update main.'],'Next, learn to contribute through a fork.',[
  frame('recap','Open and review','Push the branch, link the issue, and ask for review.',opened,['Open · PR #14','Closes #12'],'Review'),
  frame('checks','Fix and verify','Apply feedback and let the required checks finish.',ready,['✓ Approve','✓ All required checks have passed'],'Results'),
  frame('recap','Merge and clean up','Merge, delete the remote feature branch, then update local main.',pulled,['Merged · Issue #12 closed','Delete branch','$ git switch main','$ git pull'],'Completed request'),
 ]],
];
export default {'pull-requests':{
 subtitle:'Help Ada bring title search to main with a review from Sam.',
 level:'Intermediate',minutes:28,nodes,legend:LEGEND,
 metrics:[{id:'tracker',label:'PR tracker',icon:'folder'},{id:'commits',label:'PR commits',icon:'layers'},{id:'issue',label:'Linked issue',icon:'list'}],
 learn:lessons.slice(1,6).map(([short],i)=>({text:short,at:i+1})),
 steps:lessons.map(([short,title,body,text,frames],i)=>({
  short,title,body,callout:{type:'key',text},tag:i===0?'setup':i===6?'recap':'technique',
  try:prTasks[i],...frames[0],reveal:frames.slice(1).map((frame,j)=>({...frame,after:(j+1)*2200})),
 })),
}};
