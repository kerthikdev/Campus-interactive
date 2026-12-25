import { mergeTasks } from '../interactive/merge-tasks.js';
import { editMergeFile, mergeRun, mergeStart, resolution } from '../sim/merge-sim.js';
import { head } from '../sim/remote-sim.js';
import { LEGEND,term } from './_kit.js';

const model=(kind,label,x,y=40,sub)=>{
 const horizontal=x*0.94/29.44, vertical=y/17;
 return {kind,label,sub,x:(horizontal+vertical)/2,y:(vertical-horizontal)/2};
};
const nodes={
 origin:model('ancestorStone','Shared base',-330,40,'Common ancestor'),
 main:model('branchFlag','Main',-263,-58,'Current branch'),
 incoming:model('branchFlag','Search',-230,105,'Incoming branch'),
 junction:model('mergeJunction','Merge junction',0),
 pin:model('headPin','HEAD → main',-290),
 rail:model('historyRail','Commit rail',-290),
 train:model('slideTrain','Move main',0),
 tip:model('photo','Search tip',290),
 table:model('threeWayTable','Three-way table',0),
 photo:model('twoParentPhoto','Merge commit',290,40,'Two parents'),
 sheet:model('conflictSheet','Conflicted file',290,40,'Conflict markers'),
 desk:model('resolveDesk','Resolve file',-300,40,'Working folder'),
 box:model('tray','Stage resolution',0,40,'Index'),
 abort:model('abortLever','Abort merge',0,40),
 restored:model('desk','Restored desk',290,40,'Pre-merge files'),
 cloud:model('githubRooms','GitHub',290),
};
const link=(from,to,label,heads)=>({from,to,label,heads,route:'straight'});
const layouts={
 overview:{show:['main','incoming','junction'],edges:[link('main','junction','Current'),link('incoming','junction','Incoming')]},
 beforeSlide:{show:['pin','train','tip'],edges:[link('pin','train','Current tip'),link('train','tip','Search tip','none')]},
 slide:{show:['rail','train','tip'],edges:[link('rail','train'),link('train','tip','Move main')]},
 forced:{show:['rail','train','photo'],edges:[link('rail','train'),link('train','photo','Save join')]},
 base:{show:['origin','table','photo'],edges:[link('origin','table','Shared base'),link('table','photo','Combine')]},
 parents:{show:['main','incoming','photo'],edges:[link('photo','main','Parent 1'),link('photo','incoming','Parent 2')]},
 conflict:{show:['origin','table','sheet'],edges:[link('origin','table','Compare'),link('table','sheet','Conflict')]},
 resolve:{show:['desk','box','photo'],edges:[link('desk','box','Stage'),link('box','photo','Commit')]},
 abort:{show:['desk','abort','restored'],edges:[link('desk','abort','Cancel'),link('abort','restored','Restore')]},
 recap:{show:['rail','junction','cloud'],edges:[link('rail','junction','Integrate'),link('junction','cloud','Push')]},
};
const actionStatus=s=>({
 cmd:head(s),
 where:s.join,
 commits:Object.keys(s.objects).length,
});
export const mergeMetrics=actionStatus;
const scene=(key,state,cargo,ok=true)=>{
 const {show,edges:links}=layouts[key];
 const blocked=key==='slide'&&(!ok||state.rejected);
 const edges=blocked?links.map((edge,index)=>index===1?{...edge,label:'Blocked',style:'off',heads:'none'}:edge):links;
 const last=show.at(-1);
 const {from,to}=edges[key==='resolve'&&cargo?.includes('commit')?1:0];
 return {illustrated:true,syncLayout:true,show,edges,
  badges:{[last]:{text:blocked?'Fast-forward refused':state.join,tone:blocked||!ok||state.join==='Conflict'?'red':state.join==='Not started'||state.join==='Ready to commit'?'amber':'green'}},
  items:cargo&&!blocked?[{id:'merge-transfer',from,to,label:cargo,look:key==='slide'||key==='parents'?'photo':'sheet',at:100,dur:1200}]:[],
  stamp:cargo?[{node:last,effect:ok?'pop':'shake'}]:[],states:{},
 };
};
export function mergeTryScene(index,state,command,ok) {
 const key=[
  'overview',
  state.join==='Merge commit'?'forced':'slide',
  state.join==='Merge commit'?'parents':'base',
  'conflict',
  state.abortPractice?'abort':'resolve',
  'recap',
 ][index];
 return scene(key,state,command&&command.startsWith('git ')?command.split(' ').slice(0,2).join(' '):'',ok);
}

const frames=[];
function record(key,label,caption,state,command='',cargo=''){
 const result=command?mergeRun(state,command):{state,output:[],ok:true};
 const resultState=result.state;
 const output=command?['$ '+command,...result.output,'# Offline example. Git wording may vary by version.']:['# '+caption];
 return [{...scene(key,resultState,cargo,result.ok),beatLabel:label,caption,metrics:actionStatus(resultState),
  panels:[term(output,{title:'Git simulator'})]},resultState];
}
const ff=mergeStart('ff'), clean=mergeStart('clean'), conflict=mergeStart('conflict');
const merge='git merge feature/search';
const preview=(...args)=>record(...args)[0];
frames.push([
 preview('overview','Two tracks','Ada’s search must join Sam’s work on main.',clean),
 preview('slide','Fast-forward','Main moves to the existing search commit.',ff,merge,'Branch pointer'),
 preview('parents','Two parents','Different changes combine in a new merge commit.',clean,'git merge --no-edit feature/search','First parent'),
 preview('conflict','Needs a decision','Both branches edited the title, so Git pauses.',conflict,merge,'Conflicting edit'),
]);
frames.push([
 preview('beforeSlide','Main never moved','Main still points to the older commit.',ff,'git switch main'),
 preview('slide','Move the flag','Main advances to the search tip. The photo count stays the same.',ff,merge,'Branch pointer'),
 preview('forced','Keep the feature grouped','Use --no-ff to create a merge commit even here.',ff,'git merge --no-ff --no-edit feature/search','Search history'),
 preview('slide','Refuse a non-fast-forward','The branches diverged. --ff-only leaves main where it is.',clean,'git merge --ff-only feature/search'),
]);
const [mergeFrame,joined]=record('base','Combine separate changes','Sam fixed README.md. Ada changed search.js. Both survive.',clean,'git merge --no-edit feature/search','Combined files');
frames.push([
 preview('base','Find their shared base','The merge base is the commit both branches started from.',clean,'git merge-base main feature/search'),
 mergeFrame,
 preview('parents','Follow both parents','HEAD^1 was main. HEAD^2 was the incoming tip.',joined,'git log --oneline --graph','Parent'),
 preview('parents','Inspect the saved join','The Merge line lists both parent IDs.',joined,'git show --stat HEAD'),
]);
const [conflictFrame,blocked]=record('conflict','Both changed the title','The two title edits overlap. Git leaves a conflicted file.',conflict,merge,'Conflicting title');
const displayMarkers=(label,caption,state)=>({...preview('conflict',label,caption,state),
 panels:[term(state.desk['app.js'].trimEnd().split('\n'),{title:'app.js · Working file'})]});
frames.push([
 conflictFrame,
 preview('conflict','Unmerged paths','Status names app.js and explains how to finish or abort.',blocked,'git status'),
 displayMarkers('Ours, divider, theirs','HEAD starts the current side. The divider separates the incoming side.',blocked),
 displayMarkers('Read the base too','Diff3 also shows the original lines after the base marker.',mergeRun({...conflict,diff3:true},merge).state),
]);
const fixed=editMergeFile(blocked,'app.js',resolution['app.js']);
const stageFixed=mergeRun(fixed,'git add app.js').state;
frames.push([
 preview('resolve','Edit the result','Ada combines the title and removes the markers.',fixed,'git diff --check','Clean file'),
 preview('resolve','Stage the clean file','Adding app.js marks it resolved. The merge still needs a commit.',stageFixed,'git status','Resolved file'),
 preview('resolve','Save the result','Commit saves the resolution with both parents.',stageFixed,'git commit','Merge commit'),
 preview('abort','Or return to the start','Abort restores the pre-merge files in this clean-start example.',blocked,'git merge --abort','Pre-merge files'),
]);
const fetched=mergeRun(ff,'git fetch').state;
const advanced=mergeRun(fetched,merge).state;
frames.push([
 preview('recap','Get current','Fetch, switch to main, then integrate origin/main if needed.',ff,'git fetch','Remote refs'),
 preview('recap','Bring in the feature','Test the result after merging the feature branch.',fetched,merge,'Search changes'),
 preview('recap','Share the checked result','After reviewing the tree and graph, push to the remote.',advanced,'git push','Saved history'),
]);

const copy=[
 ['Overview','Two tracks, one main',['A merge brings another branch’s work into yours.','Git can move a label, create a commit, or ask you to resolve overlapping edits.'],'Ada brings feature/search into main.'],
 ['Fast-forward','Slide the label forward',['A fast-forward moves main to a commit that already contains its history.','No new commit is needed.'],'Use --no-ff to preserve the feature’s boundary in history.'],
 ['Three-way merge','Base, ours, and theirs',['The base is a shared ancestor. Ours and theirs are the two branch tips.','Git compares both tips to the base and combines separate edits.'],'A merge commit records the current tip first and the incoming tip second.'],
 ['Conflict markers','Git needs you to decide',['Git adds markers when both sides edit the same lines differently.','HEAD identifies the current side. Diff3 also shows the original lines.'],'Conflicts can also occur when both sides add a file, or one deletes it.'],
 ['Resolve or abort','Fix the sheet or undo the join',['Edit the file, stage it, then commit. You can also abort the merge.','Git can commit leftover markers. Run git diff --cached --check after staging.'],'During <a href="#/rebase/1">rebase</a>, ours is the branch receiving the replayed commits.'],
 ['Recap','The safe merge routine',['Fetch, update main, then merge the feature.','Resolve conflicts or abort. Review the tree and run tests before pushing.'],'Next, propose a merge with a pull request.'],
];
export default {merging:{
 subtitle:'Bring Ada’s search feature into main without losing Sam’s work.',
 level:'Intermediate',minutes:24,nodes,legend:LEGEND,
 metrics:[{id:'cmd',label:'HEAD',icon:'terminal'},{id:'where',label:'Join meter',icon:'folder'},{id:'commits',label:'Photos',icon:'layers'}],
 learn:['Recognize a fast-forward','Read two-parent history','Identify conflict markers','Resolve or abort a merge'].map((text,i)=>({text,at:i+1})),
 steps:copy.map(([short,title,body,text],i)=>({
  short,title,body,callout:{type:i===4?'warn':'key',text},tag:i===0?'setup':i===5?'recap':'technique',
  try:mergeTasks[i],...frames[i][0],reveal:frames[i].slice(1).map((frame,j)=>({...frame,after:(j+1)*2200})),
 })),
}};
