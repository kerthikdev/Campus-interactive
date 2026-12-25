import { undoTasks, undoCommands, undoPicture } from '../interactive/undo-tasks.js';
import { gitCommand } from '../sim/git-sim.js';
import { badSearch,undoDemo } from '../sim/undo.js';
import { LEGEND,term } from './_kit.js';

const point=(kind,sx,sy,label)=>({kind,x:(sx/29.44+sy/17)/2,y:(sy/17-sx/29.44)/2,label});
const nodes={
  board:point('caseBoard',-255,0,'Mistakes board'),map:point('undoMap',200,0,'Undo map'),
  desk:point('desk',300,105,'Desk'),eraser:point('undoEraser',30,0,'Eraser'),
  danger:point('undoGauge',-280,0,'Danger meter'),box:point('tray',-300,105,'Box'),
  hand:point('undoHand',0,55,'Lift edit'),old:point('photo',-300,0,'Old photo'),
  retake:point('camera',0,0,'Retake'),new:point('photo',310,0,'New photo'),
  rail:point('historyRail',310,-120,'Timeline rail'),dial:point('undoDial',0,-100,'Rewind dial'),
  shared:point('undoShared',-310,0,'Sam’s copy'),mirror:point('undoMirror',0,0,'Reverse changes'),
  ghost:point('photo',-300,-120,'Lost photo'),trail:point('undoTrail',0,-120,'Reflog trail'),
};
const run=(state,...commands)=>commands.reduce((s,command)=>gitCommand(s,command).state,state);
function frame(beatLabel,caption,state,cmd='',details={}) {
  const result=cmd?gitCommand(state,cmd):null;
  const next=result?.state??state;
  const picture=undoPicture(next,cmd);
  return {illustrated:true,beatLabel,caption,...picture,states:{},say:[],items:[],
    metrics:{cmd:cmd||'—',where:'HEAD '+next.head+' · '+next.staged.size+' staged',commits:next.commits.length},
    panels:[term(result?['$ '+cmd,...result.output]:['# '+caption],{title:'Example terminal'})],...details};
}
const [map,restore,unstage,amend,reset,revert,rescue,recap]=undoTasks;
const wrong=unstage.start();
const afterUnstage=run(wrong,undoCommands.unstageStyle);
const beforeAmend=amend.start();
const staged=run(beforeAmend,undoCommands.stageReadme);
const amended=run(staged,undoCommands.amend);
const lost={...rescue.start(),...undoDemo('rescue-watch')};
const reverted=run(revert.start(),'git revert '+badSearch+' --no-edit');
const rows=[
 ['Overview','Every mistake has the right undo',['Check whether the change is on the desk, in the box, or saved.','For saved changes, check who else has a copy.'],'Use the undo map to choose what you want to keep.',map,[
   frame('Bad Monday','Six mistakes need six different recovery paths.',map.start()),
   frame('Choose a path','Check where the change lives and whether Sam has it.',map.start(),'',{stamp:[{node:'map',effect:'pop'}]}),
 ]],
 ['restore','Erase a desk edit',['Restore copies the box version back to the desk.','Without a staged change, that version matches the latest photo.'],'Inspect git diff first. Unsaved lines can be lost.',restore,[
   frame('Inspect the typo','The diff shows the typo in app.js and a separate CSS edit.',restore.start(),'git diff'),
   frame('Erase one file','The typo disappears. The CSS edit stays. Successful restore prints nothing.',restore.start(),undoCommands.eraseApp,{
     edges:[{from:'eraser',to:'desk',route:'straight'}],stamp:[{node:'desk',effect:'pop'}],
     items:[{id:'erase',from:'eraser',to:'desk',label:'Restore app.js',dur:950,at:100,look:'sheet'}]}),
 ]],
 ['Unstage','Lift an edit out of the box',['Unstage returns the box to the latest photo for that file.','The edit stays on the desk.'],'Check git status before taking the next photo.',unstage,[
   frame('Find Git’s hint','Git status shows how to unstage a file.',wrong,'git status'),
   frame('Move CSS to the desk','The CSS edit survives. Git now lists it under changes outside the box.',wrong,undoCommands.unstageStyle,{
     panels:[term(['$ '+undoCommands.unstageStyle,'$ git status',...gitCommand(afterUnstage,'git status').output],{title:'Example terminal'})],
     items:[{id:'lift',from:'box',to:'desk',label:'style.css',dur:1200,at:100,look:'sheet'}]}),
 ]],
 ['Amend','Retake the latest photo',['Amend replaces the last photo with a new ID.','Stage a forgotten file first, then fix the caption.'],'Amend only when nobody else has the old photo.',amend,[
   frame('Add the forgotten file','Put README.md in the box before retaking the photo.',beforeAmend,undoCommands.stageReadme),
   frame('Replace the photo','A new photo takes over. The old ID remains in the local reflog.',staged,undoCommands.amend,{
     ghost:['old'],stamp:[{node:'retake',effect:'flash'}]}),
   frame('Check who has it','If Sam already had the old photo, his history still contains it.',amended,'',{
     show:['shared','new'],edges:[],ghost:['shared'],stamp:[]}),
 ]],
 ['Reset modes','Rewind the HEAD pin',['Reset moves the HEAD pin to another photo.','Soft keeps the box. Mixed refreshes it. Hard also overwrites the desk.'],'Hard reset discards tracked edits and may delete untracked paths in the way.',reset,[
   ...['soft','mixed','hard'].map(mode=>frame(mode+' reset',{
     soft:'HEAD moves back. The box and desk keep their contents.',
     mixed:'HEAD moves back. The box matches HEAD. The desk keeps its edits.',
     hard:'HEAD moves back. The tracked files on the desk and in the box match HEAD.',
   }[mode],{...reset.start(),mode},'git reset --'+mode+' HEAD^')),
 ]],
 ['Revert','Reverse a shared change',['Revert creates a new photo that reverses a change.','Sam’s copy still fits the shared history.'],'A merge needs a mainline parent before Git can reverse it.',revert,[
   frame('Keep Sam’s copy','Sam already has the bad photo, so keep it in the shared history.',revert.start(),'git log --oneline',{ghost:['shared']}),
   frame('Add the opposite change','The new photo restores search without removing any shared photos.',revert.start(),'git revert '+badSearch+' --no-edit',{
     panels:[term(['$ git revert '+badSearch+' --no-edit',...gitCommand(revert.start(),'git revert '+badSearch+' --no-edit').output,'$ git show HEAD',...gitCommand(reverted,'git show HEAD').output],{title:'Example terminal'})],
     items:[{id:'mirror',from:'mirror',to:'new',label:'Reverse patch',look:'photo',dur:1000,at:120}]}),
 ]],
 ['Reflog rescue','Follow the footprints',['The reflog records where HEAD pointed on this computer.','Use a saved entry to recover a commit after a reset.'],'Reflog entries expire. Preserve a recovered commit with a branch before resetting anything.',rescue,[
   frame('Find the lost photo','A hard reset moved HEAD. The reflog still records the earlier photo.',lost,'git reflog'),
   frame('Recover the commit','In this clean practice repo, reset to the saved reflog entry to recover the search commit.',lost,'git reset --hard HEAD@{1}',{ghost:[],stamp:[{node:'rail',effect:'pop'}]}),
 ]],
 ['Recap','Pick the right undo',['Look at what you need to keep, then choose the undo tool.','Reflog can rescue saved photos while their entries still exist.'],'Next, put your project on GitHub.',recap,[
   frame('Review the six repairs','Desk, box, local photos, shared photos, and lost photos each have a recovery path.',map.start(),'',{badges:{board:{text:'6 fixes reviewed',tone:'green'}}}),
   frame('Check before running','Read the command and check which edits it can discard.',restore.start(),'',{stamp:[{node:'danger',effect:'pop'}]}),
 ]],
];

export default {undo:{
  subtitle:'Help Ada recover from six Git mistakes in notes-app.',
  minutes:24,level:'Beginner',nodes,legend:LEGEND,
  metrics:[{id:'cmd',label:'Command',icon:'terminal'},{id:'where',label:'HEAD and box',icon:'folder'},{id:'commits',label:'Photos',icon:'layers'}],
  learn:['Restore one desk file','Unstage without losing edits','Amend a private photo','Choose a reset mode','Revert a shared photo','Recover a committed change'].map((text,i)=>({text,at:i+1})),
  steps:rows.map(([short,title,body,text,task,frames],i)=>({
    short,title,body,tag:i===0?'setup':i===7?'recap':'technique',callout:{type:[1,3,4].includes(i)?'warn':'key',text},
    try:task,...frames[0],reveal:frames.slice(1).map((entry,index)=>({...entry,after:(index+1)*2600})),
  })),
}};
