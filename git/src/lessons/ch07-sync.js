import { syncTasks } from '../interactive/sync-tasks.js';
import { syncStart,syncRun,counts,adaCommit,samPush,url,head } from '../sim/remote-sim.js';
import { LEGEND,term } from './_kit.js';

const model={
 desk:['desk','Ada’s desk'],album:['album','Local album'],cloud:['githubRooms','GitHub album'],
 bridge:['syncBridge','Origin address'],cart:['syncCart','Delivery cart'],mirror:['syncShelf','origin/main'],
 mail:['syncMailbox','Fetch mailbox'],tie:['syncString','Upstream link'],score:['syncScore','Sync scoreboard'],
 crane:['syncCrane','Replay crane'],guard:['syncGuard','Push gate'],rail:['historyRail','Commit rail'],
 flag:['branchFlag','Branch pointer'],pin:['headPin','HEAD'],lever:['railSwitch','Track switch'],
 peel:['peelLabel','Remove label'],cloudFlag:['cloudFlag','Remote branch'],tag:['nameTag','Name printer'],
};
const remote=[
 ['Overview','Two albums, one project','Push sends your saved photos. Fetch reads GitHub’s history.','Your mirror stays unchanged until Git contacts the remote.',
 ['album','mirror','cloud'],[
 ['One local photo','Ada saves a photo. Her branch is one commit ahead.','git status','ada'],
 ['Sam publishes','Sam updates GitHub. Ada’s mirror still shows the previous version.','git status','sam'],
 ['Look again','Fetch refreshes the mirror. Ada sees one commit in each direction.','git fetch'],
 ]],
 ['origin','The saved address','A remote is a saved URL. Origin is the usual name.','Inspect the fetch and push addresses before sharing.',
 ['desk','bridge','cloud'],[
 ['Save an address','Ada adds origin with the notes-app URL.','git remote add origin '+url],
 ['Inspect both lanes','Git lists the address used for fetch and the address used for push.','git remote -v'],
 ]],
 ['push -u','Send photos and remember where','Push publishes commits. An upstream is the remote branch your local branch tracks.','Use -u when publishing a branch for the first time.',
 ['cart','tie','cloud'],[
 ['Publish main','Three photos arrive at GitHub. The upstream ties main to origin/main.','git push -u origin main'],
 ['Same photos','The upstream already exists. A plain push has nothing new to send.','git push'],
 ]],
 ['Fetch vs pull','Look first, or bring it in','Fetch updates the mirror shelf. Pull also integrates the fetched history into your branch.','Fetch can leave your desk and local branch untouched.',
 ['mail','mirror','desk'],[
 ['Fetch only','Sam’s photos reach origin/main. Ada’s files stay as they were.','git fetch'],
 ['Read the count','Ada can now see that main is two commits behind.','git status'],
 ['Pull forward','Pull advances main and updates the desk. No replay is needed.','git pull'],
 ]],
 ['Pull --rebase','Put your photo after Sam’s','Rebase replays your changes after the fetched commits. The new parent changes the ID.','These practice changes touch separate files. Conflicts come in Topic 9.',
 ['rail','crane','cloud'],[
 ['Two lines of work','Git asks how to reconcile the divergent histories.','git pull'],
 ['Replay Ada’s photo','The crane places Ada’s change after both of Sam’s photos.','git pull --rebase'],
 ['Publish the result','The remote advances without losing Sam’s work.','git push'],
 ]],
 ['Rejected push','GitHub has photos you need','A push is rejected when it would overwrite remote history.','Fetch and integrate first. Topic 12 covers safer force options.',
 ['cart','guard','cloud'],[
 ['Fetch first','The gate rejects Ada’s push because GitHub has Sam’s work.','git push'],
 ['Refresh origin/main','Fetch updates origin/main. Ada’s local commits stay where they are.','git fetch'],
 ['Send both histories','The second push succeeds after Ada integrates the remote.','git pull --rebase;git push'],
 ]],
 ['Recap','The daily sync routine','Fetch, inspect, integrate, save your work, then push.','Next, use a branch to build without touching main.',
 ['desk','mirror','cloud'],[
 ['Inspect first','Fetch before deciding how to integrate.','git fetch;git status','sam'],
 ['Bring the desk up to date','Pull moves the desk to the fetched version.','git pull'],
 ['Publish a new photo','After Ada saves a change, push brings the albums into sync.','git push','ada'],
 ]],
];
const branches=[
 ['Overview','A safe side track','A branch lets Ada build search while main stays usable.','Give unfinished work its own branch.',
 ['rail','lever','cloud'],[
 ['Users need main','Unfinished work on main can reach users after it is published.','git log --oneline'],
 ['Split the track','Ada creates search and keeps main on the original photo.','git switch -c search;git commit -m "Draft search"'],
 ]],
 ['Branch pointer','A branch is a movable label','A branch name points to one commit. A new commit advances the active branch.','Two branch names can point to the same commit.',
 ['rail','flag','album'],[
 ['Add another label','Creating search does not switch away from main.','git branch search;git branch -v'],
 ['Advance main','The main label moves. Search still points to the earlier photo.','git commit -m "Add notes";git log --oneline --decorate --all'],
 ]],
 ['HEAD','Follow the active branch','HEAD tells Git what you are working on. Detached HEAD points directly at a commit.','Give a detached commit a branch name to keep it handy.',
 ['rail','pin','desk'],[
 ['Switch tracks','HEAD follows search, and the desk matches that branch.','git switch search'],
 ['Visit an earlier photo','HEAD points directly to the commit, outside any branch.','git switch --detach 4c1d2e7'],
 ['Keep the detached work','A new branch gives the detached work a name.','git commit -m "Save search notes";git switch -c rescue'],
 ]],
 ['switch -c','Create and switch','Git branch creates a label. Git switch -c creates it and moves HEAD.','Git blocks a switch that would overwrite local edits.',
 ['pin','lever','desk'],[
 ['Carry the edit','Creating fix/login from the same starting photo keeps Ada’s desk edit.','git switch -c fix/login origin/main'],
 ['Protect the desk','Git blocks search because switching would overwrite the edited file.','git switch search'],
 ['Save and switch','Commit the login edit before switching to search.','git commit -m "Fix login";git switch search'],
 ]],
 ['Delete branches','Peel off finished labels','Deleting a merged branch removes its name. The commits remain reachable.','Keep unfinished branches. Prune remote-tracking names after they disappear upstream.',
 ['flag','peel','cloudFlag'],[
 ['Clean a merged label','The docs label can go. Its photo is still on main.','git branch -d docs'],
 ['Protect unfinished work','Git refuses to delete the unmerged search branch with -d.','git branch -d search'],
 ['Clean the mirror','Delete the remote old branch and prune a stale tracking name.','git push origin --delete old;git fetch --prune'],
 ]],
 ['Naming','Name the work','Use a short name that describes the task. Teams often use type and hyphens.','A name may satisfy Git and still be hard to understand.',
 ['desk','tag','flag'],[
 ['Reject spaces','The printer rejects a name with a space.','git switch -c "my branch"'],
 ['Print a clear name','The fix prefix and issue number give Sam useful context.','git branch fix/42-empty-email;git branch -v'],
 ]],
 ['Recap','Build on a side track','Start from current main. Create a branch, save your work, and publish it.','Next, join the tracks and resolve conflicts.',
 ['lever','cloudFlag','cloud'],[
 ['Create the feature','Ada switches to a separate track and saves the feature.','git switch -c feature/search-filter;git commit -m "Add filter logic";git commit -m "Test search filters"'],
 ['Publish with an upstream','GitHub now has the feature branch. Main still serves the original version.','git push -u origin feature/search-filter'],
 ]],
];
export const syncScene=(index,isBranch,s,command='',ok=true,hasChange=true)=>{
 const ids=(isBranch?branches:remote)[index][4].map((id,n)=>id+n);
 const {ahead,behind}=counts(s);
 const verb=command.split(';').at(-1)?.split(' ')[1];
 const isFetch=!isBranch && (verb==='fetch' || command==='git fetch;git status');
 if(isFetch && index===5)ids[1]='mirror1';
 const relation=(from,to,label,style)=>({from:ids[from],to:ids[to],label,style,route:'straight'});
 const reverse=verb==='fetch'||verb==='pull';
 const edges=isBranch
  ? [relation(0,1),relation(1,2)]
  : index===3 ? [...(reverse?[relation(0,1,'Fetch')]:[]),...(verb==='pull'?[relation(1,2,'Integrate')]:[])]
  : isFetch ? [relation(2,1,'Fetch')]
  : reverse ? [relation(2,1,'Fetch'),{...relation(1,0,'Integrate',ok?undefined:'off'),...(!ok?{heads:'none'}:{})}]
  : verb==='push' ? [relation(0,1),{...relation(1,2,undefined,ok?undefined:'off'),...(!ok?{heads:'none'}:{})}]
  : [];
 const label=isBranch?(s.branch?'HEAD → '+s.branch:'Detached HEAD'):`↑ ${ahead} · ↓ ${behind}`;
 const badges={[ids[2]]:{text:label,tone:!ok?'red':behind?'amber':'green'}};
 if(!ok&&verb==='push')badges[ids[1]]={text:'Push rejected',tone:'red'};
 if(index===3&&!isBranch) badges[ids[1]]={text:s.mirror.main||'No mirror yet',tone:'green'};
 const action=isFetch?'fetch':verb;
 const transfer=hasChange&&ok&&['fetch','pull','push','commit','switch','branch'].includes(action);
 const [source,target]=isBranch?[1,2]:index===3?[0,verb==='pull'?2:1]:isFetch?[2,1]:reverse?[2,0]:[0,2];
 const cargo=isBranch?(verb==='switch'?'Working files':'Branch label'):isFetch?'Fetched references':'Commit information';
 return {illustrated:true,syncLayout:true,show:ids,edges,badges,states:{},
  items:transfer?[{id:'transfer',from:ids[source],to:ids[target],label:cargo,look:verb==='switch'?'sheet':'photo',at:100,dur:1100}]:[],
  stamp:command?[{node:ids[1],effect:ok?'pop':'shake'}]:[]};
};
function make(isBranch){
 const rows=isBranch?branches:remote;
 const nodes={};
 for(const [,,,,ids] of rows)ids.forEach((id,i)=>{
  const [kind,label]=model[id],sx=(i-1)*230,sy=25;
  nodes[id+i]={kind,label,x:(sx/29.44+sy/17)/2,y:(sy/17-sx/29.44)/2};
 });
 return {subtitle:isBranch?'Give unfinished work a safe track of its own.':'Keep Ada’s local album and GitHub in sync while Sam works.',
  minutes:24,level:'Beginner',legend:LEGEND,nodes,
  metrics:[{id:'cmd',label:'Action',icon:'terminal'},{id:'where',label:'HEAD',icon:'folder'},{id:'commits',label:'Tracking',icon:'layers'}],
  learn:rows.slice(1,6).map(([short],i)=>({text:short,at:i+1})),
  steps:rows.map(([short,title,body,key,,beats],i)=>{
   const task=syncTasks[(isBranch?7:0)+i];
   let s=syncStart(!isBranch&&i===2?'first':task.start().kind);
   const frames=beats.map(([beatLabel,caption,commands,event])=>{
    if(event==='ada')s=adaCommit(s);
    if(event==='sam')s=samPush(s);
    const output=[];
    let ok=true;
    for(const command of commands.split(';')){
     const result=syncRun(s,command);
     s=result.state;ok=result.ok;
     output.push('$ '+command,...result.output,'');
    }
    const {ahead,behind}=counts(s);
    return {...syncScene(i,isBranch,s,commands,ok,!output.includes('Everything up-to-date')),beatLabel,caption,
     metrics:{cmd:beatLabel,where:s.branch??head(s),commits:isBranch?Object.keys(s.local).length+' branches':`↑ ${ahead} · ↓ ${behind}`},
     panels:[term([...output,'# Offline example. Git wording may vary by version.'],{title:'Git simulator'})]};
   });
   return {short,title,body:[body],callout:{type:'key',text:key},tag:i===0?'setup':i===6?'recap':'technique',
    try:task,...frames[0],reveal:frames.slice(1).map((f,j)=>({...f,after:2500*(j+1)}))};
  }),
 };
}
export default {remotes:make(false),branches:make(true)};
