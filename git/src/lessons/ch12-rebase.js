import { rebaseRun,rebaseStart,rebaseMetrics } from '../sim/rebase-sim.js';
import { rebaseTasks,exerciseRebase } from '../interactive/rebase-tasks.js';
import { LEGEND,term } from './_kit.js';

const node=(kind,label,sx,sy=42)=>({kind,label,x:(sx/29.44+sy/17)/2,y:(sy/17-sx/29.44)/2});
const nodes={
 rail:node('historyRail','Old commits',-235),crane:node('syncCrane','Replay crane',0),socket:node('baseSocket','New base',235),
 ancestor:node('ancestorStone','Old base',-235),flag:node('pauseFlag','Rebase paused',0),conflict:node('conflictSheet','Resolve search.js',235),
 old:node('photo','Original ID',-235),merge:node('twoParentPhoto','Merge commit',235),new:node('photo','Replayed ID',235),
 todo:node('todoBoard','Todo list',-235),glue:node('glueStation','Combine commits',0),drop:node('shredder','Drop commit',235),
 fence:node('sharedFence','Shared history',0),sam:node('person','Sam’s work',235),
 mirror:node('syncShelf','Expected tip',-235),lock:node('leaseLock','Lease check',0),cloud:node('githubRooms','Remote tip',235),
 reflog:node('undoTrail','Reflog',-235),desk:node('desk','Test changes',0),album:node('album','Tidy commits',235),
};
const views={
 replay:[['rail','crane','socket'],['Lift old commit','Replay on main']],
 rebase:[['ancestor','crane','socket'],['Read old parent','Attach copy']],
 conflict:[['ancestor','flag','conflict'],['Replay stops','Resolve file']],
 compare:[['old','crane','new'],['Read old patch','Write new ID']],
 merge:[['old','crane','merge'],['Read history','Join both parents']],
 todo:[['todo','glue','drop'],['Choose verbs','Omit debug']],
 edit:[['todo','flag','album'],['Pause on edit','Amend commit']],
 shared:[['old','fence','sam'],['Shared commit','Sam depends on it']],
 lease:[['mirror','lock','cloud'],['Expected ID','Compare remote']],
 recover:[['reflog','desk','album'],['Find old ID','Restore branch']],
 recap:[['reflog','desk','cloud'],['Rewrite and test','Publish safely']],
};
export function rebasePicture(view,s,label='',ok=true){
 const [show,labels]=views[view];
 const edges=labels.map((text,i)=>({from:show[i],to:show[i+1],label:text,route:'straight',...(i===1&&!ok?{style:'off',heads:'none'}:{})}));
 return {illustrated:true,syncLayout:true,show,edges,states:{},badges:{[show[2]]:{text:s.status,tone:!ok?'red':s.status==='Published'?'green':'amber'}},
 items:label&&ok?[{id:'rebase-card',from:show[0],to:show[2],label,look:'photo',at:80,dur:1000}]:[],
 stamp:label?[{node:show[1],effect:ok?'pop':'shake'}]:[]};
}
export function rebaseTryScene(s,command,ok){
 const ideal=['replay','rebase',s.merged?'merge':'compare','todo','shared','lease','recap'][s.exercise];
 const view=s.pending?.edit?'edit':s.pending?'conflict':s.recovered?'recover':ideal;
 return rebasePicture(view,s,command?'Commit':undefined,ok);
}
function shot(view,beatLabel,caption,s,output=[],cargo='',ok=true){
 return {...rebasePicture(view,s,cargo,ok),beatLabel,caption,metrics:rebaseMetrics(s),
  panels:[term([...output,'# Offline example. Git wording may vary by version.'],{title:'Git simulator'})]};
}
function command(view,label,caption,s,cmd,cargo){
 const result=rebaseRun(s,cmd);
 return shot(view,label,caption,result.state,['$ '+cmd,...result.output],cargo,result.ok);
}
const start=rebaseStart(1),paused=rebaseRun(start,'git rebase main'),done=exerciseRebase(paused.state,'auto-resolve').state;
const originals=start.commits.map((c,i)=>String.fromCharCode(65+i)+' '+c.id+' '+c.message);
const rebuilt=done.commits.map((c,i)=>String.fromCharCode(65+i)+'′ '+c.id+' '+c.message);
const todostart=rebaseRun(rebaseStart(3),'git rebase -i main');
const stop=rebaseRun(todostart.state,'apply todo',{rows:todostart.state.editor.rows.map((row,i)=>i===0?{...row,action:'edit'}:row)});
const compareStart=rebaseStart(2);
const merged=rebaseRun(compareStart,'git merge main').state;
const comparisonReplay=rebaseRun(compareStart,'git rebase main').state;
const leaseStart=rebaseStart(5);
const freshRewrite=exerciseRebase(rebaseRun(leaseStart,'git rebase main').state,'auto-resolve').state;
const rejected=rebaseRun(freshRewrite,'git push --force-with-lease').state;
const rebased=rebaseRun(rebaseRun(rejected,'git fetch origin').state,'integrate reviewed changes').state;
const rows=[
 ['Overview','Same changes, cleaner story',['Rebase replays your commits on a different starting point.','The replay makes new commit IDs.'],'Rewrite only commits nobody else uses.',[
  shot('replay','Four private commits','Ada’s old branch starts behind Sam’s main.',start,originals),
  shot('rebase','Begin replay','The crane writes new commits on the latest main.',done,rebuilt,'Replayed commits'),
  command('recover','Find the old history','The reflog records the old tip for local recovery.',done,'git reflog','Old commit'),
 ]],
 ['Rebase main','Replay on the newest main',['Git applies one commit at a time.','If both sides changed the same lines, Git pauses.'],'During rebase, ours is the onto-side. Theirs is the replayed commit. <a href="#/merging/4">Compare merge conflicts</a>.',[
  {...shot('rebase','Replay the first three','Ada’s earlier edits fit on Sam’s main.',paused.state,rebuilt.slice(0,3)),
   items:rebuilt.slice(0,3).map((label,i)=>({id:'replay-'+i,from:'ancestor',to:'socket',label,look:'photo',at:100+i*570,dur:510}))},
  command('conflict','Conflicting search limit','Sam’s main and Ada’s patch both changed this line.',start,'git rebase main'),
  shot('conflict','Read the two sides','HEAD is the onto-side. The incoming block is Ada’s replayed commit.',paused.state,paused.state.pending.tree['search.js'].split('\n')),
  shot('rebase','Stage and continue','Stage the resolved file, then continue replay.',done,['$ git add search.js','$ git rebase --continue','Successfully rebased and updated refs/heads/feature/search.',...rebuilt],'Resolved patch'),
 ]],
 ['Rebase vs merge','Two ways to catch up',['In this diverged example, merge joins both histories with a new commit.','Rebase copies your changes onto main with new IDs.'],'Merge keeps the original IDs. <a href="#/pull-requests/6">See PR merge options</a>.',[
  command('merge','Merge keeps the originals','The join records both parents and leaves the old IDs intact.',merged,'git log --oneline --graph','Merge commit'),
  command('compare','Rebase makes a line','The branch becomes a linear sequence of copies.',comparisonReplay,'git log --oneline --graph','New IDs'),
  shot('compare','Compare the patch series','Range-diff can summarize patch differences before and after a rewrite.',comparisonReplay,['$ git range-diff 4c1d2e7..c2c7649 main..HEAD','# The first range names the original series in this example.']),
 ]],
 ['Interactive rebase','Edit your private story',['The todo lists commits from oldest to newest.','Pick keeps a patch. Reword changes its message.'],'Squash combines messages. Fixup keeps the previous message.',[
  shot('todo','Open the todo','Each line pairs a commit with an action.',todostart.state,['$ git rebase -i main',...todostart.output]),
  shot('todo','Combine or discard','Fold follow-up changes, and drop an unwanted debug patch.',todostart.state,['# This is a combination of 2 commits.','# fixup keeps the previous message.','# drop omits this patch.'],'Todo change'),
  shot('edit','Stop for edits','Edit stops after replay so you can amend the commit.',stop.state,stop.output,'Edit stop'),
  shot('todo','Prepare a fixup','Autosquash moves a fixup beside its target.',todostart.state,['$ git commit --fixup=<commit>','$ git rebase -i --autosquash main']),
 ]],
 ['Shared history','The golden rule',['Sam’s branch depends on Ada’s published commits.','Replacing those IDs can make Sam’s history diverge.'],'Agree with collaborators before rewriting shared work.',[
  shot('shared','Sam depends on the old IDs','Sam has built new work on Ada’s original commits.',rebaseStart(4),originals),
  shot('shared','A forced rewrite breaks the connection','Sam still has the old commits after the remote moves.',rebaseStart(4),['Your branch and origin/feature/search have diverged.','# Simplified collaborator view.'], 'Shared branch',false),
  shot('shared','Protect shared history','Keep shared commits in place. Rewrite only the private suffix.',rebaseStart(4),['$ git rebase -i HEAD~2'],'Private commits'),
 ]],
 ['Force-with-lease','Protect Sam’s new commits',['A lease compares the expected remote tip with the actual tip.','A stale lease blocks the update.'],'A background fetch can update the implicit lease. Inspect the exact remote tip before retrying. <a href="#/undo/7">Recover with reflog</a>.',[
  command('lease','Plain push refuses a rewrite','The rewritten branch is not a fast-forward of origin.',rebased,'git push'),
  command('lease','Someone pushed first','The expected remote tip no longer matches Sam’s commit.',freshRewrite,'git push --force-with-lease'),
  command('lease','Review, preserve, and retry','Ada includes Sam’s patch and publishes against the reviewed tip.',rebased,'git push --force-with-lease','Safe update'),
  shot('recover','Keep a way back','Find the old tip in the reflog and preserve it on a branch.',done,['$ git reflog','# Old tip in this example: c2c7649','$ git branch before-rebase c2c7649'],'Old tip'),
 ]],
 ['Recap','The clean-history routine',['Fetch, replay, then tidy only private commits.','Resolve conflicts, run tests, and inspect the history before publishing.'],'<a href="#/remotes/5">Pull with rebase</a> and <a href="#/forks/4">fork sync</a> use the same history concepts.',[
  shot('recap','Prepare fresh history','Fetch Sam’s main. Replay feature work onto its tip.',start,['$ git fetch origin','$ git rebase origin/main'],'Updated refs'),
  shot('todo','Tell a clear story','Use the todo to combine or reword related commits.',todostart.state,['$ git rebase -i main'],'Story commits'),
  command('recap','Publish the reviewed tip','Publish with a lease. Next, park work with stash and mark releases with tags.',rebased,'git push --force-with-lease','Reviewed history'),
 ]],
];
export default {rebase:{subtitle:'Help Ada tidy feature/search before Sam reviews it.',minutes:30,level:'Intermediate',nodes,legend:LEGEND,
 metrics:[{id:'base',label:'Base',icon:'folder'},{id:'story',label:'Tidiness',icon:'layers'},{id:'status',label:'History',icon:'list'}],
 learn:rows.slice(1,6).map(([text],i)=>({text,at:i+1})),
 steps:rows.map(([short,title,body,text,frames],i)=>({short,title,body,callout:{type:'key',text},tag:i===0?'setup':i===6?'recap':'technique',
 try:rebaseTasks[i],...frames[0],reveal:frames.slice(1).map((frame,j)=>({...frame,after:(j+1)*2200}))})),
}};
