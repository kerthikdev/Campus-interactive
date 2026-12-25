import { gitCommand, shortStatus } from '../sim/git-sim.js';
import { hunks } from '../sim/patch.js';
import { previewSearch } from '../sim/history.js';
import { badSearch, cleanCaption, undoDemo } from '../sim/undo.js';

const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const buttons = (actions) => actions.map(([action,label,pressed])=>`<button class="btn btn--sm" type="button" data-action="${esc(action)}"${pressed===undefined?'':` aria-pressed="${pressed}"`}>${esc(label)}</button>`).join('');
const tip = state => state.commits.at(-1);
const saved = (s,name) => tip(s).snapshot[name];
const check = (question,options,answer) => ({question,options,answer});
const moves = [
  ['Desk typo','Restore','restore'],['Wrong file in the box','Unstage','unstage'],
  ['Wrong caption','Amend','amend'],['Premature photos','Reset','reset'],
  ['Bad photo shared with Sam','Revert','revert'],['Lost a saved photo','Reflog','rescue'],
];

export const undoCommands = {
  diff:'git diff',status:'git status',stageReadme:'git add README.md',unstageReadme:'git restore --staged README.md',
  unstageStyle:'git restore --staged style.css',unstageApp:'git restore --staged app.js',
  saveApp:'git commit -m "Sort notes by date"',amend:`git commit --amend -m "${cleanCaption}"`,
  amendNoEdit:'git commit --amend --no-edit',log:'git log --oneline',reflog:'git reflog',
  eraseApp:'git restore app.js',eraseStyle:'git restore style.css',
};
const setup = scenario => {
  const state = undoDemo(scenario);
  return {...state,scenario,original:state.head,initialFiles:state.files,
    resetRound:0,mode:'soft',sorted:{},selected:null,readLog:false,risky:0};
};

const resetGoals = [
  'Move HEAD back and keep the changes ready to recommit.',
  'Move HEAD back and keep the changes on the desk.',
  'Move HEAD back and discard the commit changes and unsaved draft.',
];
const done = {
  restore:s=>s.files['app.js'].content===saved(s,'app.js') && s.files['style.css'].content===s.initialFiles['style.css'].content,
  unstage:s=>s.head!==s.original&&tip(s).changed.join()==='app.js'&&['README.md','style.css'].every(name=>
    !s.staged.has(name)&&s.files[name].content===s.initialFiles[name].content&&s.files[name].content!==saved(s,name)),
  amend:s=>s.head!==s.original&&tip(s).msg===cleanCaption&&tip(s).changed.join()==='README.md,app.js'&&s.reflog.some(entry=>entry.hash===s.original),
  reset:s=>s.resetRound===3,
  revert:s=>tip(s).parent===s.original&&tip(s).reverts===s.objects[badSearch].fullHash&&previewSearch(tip(s))==='Search works',
  rescue:s=>s.readLog&&s.reflog.some(entry=>entry.hash===s.head&&entry.message.startsWith('commit (amend):')),
};

const tasks = [
  ['map','Place all six mistakes on the undo map. Select a card, then choose its destination.','All six mistakes have a recovery path.',
    check('Sam already has the bad photo. Which undo is safe?',['Reset the shared history','Revert the bad photo'],1),s=>Object.keys(s.sorted).length===6],
  ['restore','Erase the typo in app.js. Keep the style.css change.','The typo is gone. Your CSS edit stayed on the desk.',
    check('Can reflog recover the erased typo?',['No, the edit was never committed.','Yes, all desk changes are recorded.'],0)],
  ['unstage','Commit only app.js. Keep the other two edits on the desk.','The new photo contains app.js alone.',
    check('What happens to a desk edit after unstage?',['It is deleted.','It stays on the desk.'],1)],
  ['amend','Fix the caption and add README.md to the same replacement photo.','Both files are in the replacement photo. The old ID is in reflog.',
    check('Does amend edit the original photo?',['It replaces the photo with a new ID.','It edits the photo in place.'],0)],
  ['reset','Use each of the three reset modes to solve the shown challenge.','You matched all three modes to the right result.',
    check('Which mode keeps the box intact?',['Mixed','Hard','Soft'],2)],
  ['revert','Find the commit that broke search. Add a photo that reverses it.','Search works. Sam’s shared photo remains in history.',
    check('Why is revert suitable for a shared commit?',['It adds a new commit.','It deletes the remote copy.'],0)],
  ['rescue','Read the reflog and restore the amended photo after the accidental reset.','The amended photo and README change are back.',
    check('Which can reflog recover?',['An unsaved desk edit','A commit still referenced by the reflog'],1)],
  ['drill','Solve six undo scenarios. Take as much time as you need.','All six undo scenarios solved.',
    check('What do you check before changing a saved photo?',['Whether anyone else has it','Whether its ID is short'],0),s=>s.drillSolved===6],
];
export const undoTasks = tasks.map(([scenario,hint,success,question,goal])=>({
  kind:'undo-'+scenario,hint,success,check:question,goal:goal??done[scenario],
  start:()=> {
    if (scenario!=='drill') return setup(scenario);
    const remaining=Object.keys(done), order=[];
    while(remaining.length) order.push(...remaining.splice(Math.floor(Math.random()*remaining.length),1));
    return {...setup(order[0]),order,drillSolved:0};
  },
}));

export function danger(command) {
  const [tool,verb,...args]=command.trim().split(/\s+/);
  if(tool!=='git') return 'Safe';
  if(verb==='restore'&&!args.includes('--staged')||verb==='reset'&&args.includes('--hard')) return 'Danger';
  return verb==='reset'||verb==='commit'&&args.includes('--amend')?'Careful':'Safe';
}

function meter(command) {
  const level=danger(command);
  const about = level==='Danger'?'Unsaved edits may be discarded.':level==='Careful'?'Changes local history. Check sharing first.':'Keeps saved history intact.';
  return `<p class="undo-meter" data-risk="${level.toLowerCase()}"><strong>${level}</strong> ${about}</p>`;
}

export function undoControls(s, completed, pending) {
  const board='<ol class="undo-board" aria-label="Bad Monday mistakes">'+moves.map(([label,,key],i)=>
    `<li data-fixed="${Boolean(completed[i+1])}">${completed[i+1]?'✓ ':''}${esc(label)}<small>${completed[i+1]?'Fixed':'Open'}${s.scenario===key?' · Current':''}</small></li>`).join('')+'</ol>';
  if(pending) return board+`<section class="undo-confirm" role="region" aria-label="Confirm undo">
    ${meter(pending.command)}<strong>${esc(pending.command)}</strong><p>${esc(pending.note)}</p>
    <pre tabindex="0" aria-label="Lines that would change">${esc(pending.diff.join('\n'))}</pre>
    ${buttons([['undo-confirm','Discard changes'],['undo-cancel','Cancel']])}</section>`;
  if(s.drillSolved===6) return board+`<p><strong>6 of 6 solved.</strong> ${s.risky} unneeded destructive commands confirmed.</p>`;
  const round=s.order?`<p><strong>Drill ${s.drillSolved+1} of 6</strong> · ${tasks.find(([kind])=>kind===s.scenario)[1]}</p>`:'';
  return board+round+scenarioControls(s);
}

function scenarioControls(s) {
  const cmd = (key,label) => [key,label??undoCommands[key]];
  switch(s.scenario) {
    case 'map': return `<div class="undo-map">
      <p>Unsaved? Check the desk or box. Saved? Check who has the photo. Lost commit? Check reflog.</p>
      <div class="undo-map__cards" aria-label="Mistakes" role="group">${moves.map(([label],i)=>`<button type="button" class="btn btn--sm" data-action="undo-pick-${i}" data-undo-card="${i}" draggable="true" aria-pressed="${s.selected===i}" ${s.sorted[i]?'disabled':''}>${s.sorted[i]?'✓ ':''}${esc(label)}</button>`).join('')}</div>
      <div class="undo-map__targets" aria-label="Place selected mistake" role="group">${moves.map(([,label,key])=>`<button type="button" class="btn btn--sm" data-action="undo-place-${key}" data-undo-target="${key}">${label}</button>`).join('')}</div>
      </div>`;
    case 'restore':return meter(undoCommands.eraseApp)+buttons([cmd('diff'),cmd('eraseApp'),cmd('eraseStyle')]);
    case 'unstage':return meter(undoCommands.unstageReadme)+buttons([cmd('status'),...['unstageReadme','unstageStyle','unstageApp','saveApp'].map(key=>cmd(key))]);
    case 'amend':return meter(undoCommands.amend)+`<p>Current caption <strong>${esc(tip(s).msg)}</strong> · ${tip(s).hash}</p>`+
      buttons([cmd('diff'),cmd('stageReadme'),cmd('amend','Amend with corrected caption'),cmd('amendNoEdit'),cmd('reflog')]);
    case 'reset': {
      const mode=s.mode;
      return `<div class="undo-reset"><p><strong>${s.resetRound<3?'Challenge '+(s.resetRound+1)+' of 3':'All three solved'}</strong> ${resetGoals[s.resetRound]??''}</p>
        <label><span>Rewind dial</span> <input type="range" min="0" max="2" value="${['soft','mixed','hard'].indexOf(mode)}" data-undo-mode aria-valuetext="${mode}"><output>${mode}</output></label>
        <table><thead><tr><th>Mode</th><th>HEAD</th><th>Box</th><th>Desk</th></tr></thead>
        <tbody>${[['soft','Kept','Kept'],['mixed','Matches HEAD','Kept'],['hard','Matches HEAD','Matches HEAD']].map(([id,index,desk])=>`<tr data-active="${id===mode}"><th>${id}</th><td>Moves back</td><td>${index}</td><td>${desk}</td></tr>`).join('')}</tbody></table>
        ${meter('git reset --'+mode)}${buttons([['undo-run-reset','Run git reset --'+mode+' HEAD^']])}</div>`;
    }
    case 'revert': return meter('git revert')+buttons([cmd('log')])+(s.readLog?
      buttons([...s.commits].slice(-5).reverse().map(photo=>['undo-revert-'+photo.hash,`Revert ${photo.hash} · ${photo.msg}`])):'')+
      `<p role="status">${previewSearch(tip(s))} · ${s.commits.length} photos</p>`;
    case 'rescue': return meter('git reset --hard')+buttons([cmd('reflog')])+(s.readLog?
      buttons(s.reflog.slice(0,4).map(({message},i)=>['undo-rescue-'+i,`HEAD@{${i}} · ${message}`])):'');
    default:return '';
  }
}

export function undoAction(s, action) {
  const reply = (state,text='',command='')=>({state,text,command});
  if(Object.hasOwn(undoCommands,action)) return reply(s,'',undoCommands[action]);
  if(action.startsWith('undo-pick-')) return reply({...s,selected:Number(action.slice(10))},'Choose where this mistake belongs.');
  if(action.startsWith('undo-place-')) {
    if(s.selected===null) return reply(s,'Choose a mistake first.');
    const key=action.slice(11);
    if(moves[s.selected]?.[2]!==key) return reply(s,'Check whether the change is on the desk, in the box, saved, or shared.');
    return reply({...s,sorted:{...s.sorted,[s.selected]:key},selected:null},'Matched. Choose another mistake.');
  }
  if(action==='undo-run-reset'&&s.resetRound<3) return reply(s,'','git reset --'+s.mode+' HEAD^');
  if(action.startsWith('undo-revert-')) return reply(s,'','git revert '+action.slice(12)+' --no-edit');
  if(action.startsWith('undo-rescue-')) return reply(s,'','git reset --hard HEAD@{'+action.slice(12)+'}');
  return null;
}

export function pendingUndo(s,command) {
  if(danger(command)!=='Danger') return null;
  const result=gitCommand(s,command);
  if(!result.ok) return null;
  const diff=Object.keys(s.files).flatMap(name=>{
    const before=s.files[name].content,after=result.state.files[name]?.content??'';
    if(before===after) return [];
    return [name,...hunks(before,after).flatMap(hunk=>[
      ...hunk.removed.map(line=>'− '+line),...hunk.added.map(line=>'+ '+line),
    ])];
  });
  if(!diff.length) return null;
  return {command,diff,note:'These lines will leave the desk. Reflog can recover saved commits only.'};
}

export function undoRun(previous,result,command) {
  if(!result.ok) return {state:result.state,text:result.output.at(-1)==='fatal: revert failed'?'Check the selected photo and the terminal. A merge needs a mainline parent.':''};
  let state = result.state;
  let text = '';
  if (previous.scenario==='rescue' ? /^git\s+reflog\b/.test(command) : /^git\s+log\b/.test(command)) state={...state,readLog:true};
  if(previous.scenario==='restore' && state.files['style.css'].content!==previous.files['style.css'].content && /^git\s+restore\b/.test(command)) {
    return {state:{...previous,risky:previous.risky+1},text:'That would erase the CSS edit. The sandbox kept it so you can retry.'};
  }
  if(previous.scenario==='reset'&&state.head!==previous.head) {
    const expected=['soft','mixed','hard'][previous.resetRound];
    const actual=command.includes('--hard')?'hard':command.includes('--soft')?'soft':'mixed';
    if(actual===expected&&state.head===previous.objects[previous.head].parent) {
      const count=previous.resetRound+1;
      if (count<3) state={...previous,...undoDemo(count===2?'hard':'reset'),resetRound:count,mode:actual};
      else state={...state,resetRound:count,mode:actual};
      text=count===3?'All three results verified.':'Correct. A fresh copy is ready for the next mode.';
    } else {
      state={...previous,risky:previous.risky+(actual==='hard'?1:0)};
      text='That result does not match this challenge. The sandbox restored your starting state.';
    }
  }
  if(previous.order && done[previous.scenario]?.(state)) {
    const count=previous.drillSolved+1;
    state=count===6?{...state,drillSolved:count}:{...setup(previous.order[count]),order:previous.order,drillSolved:count,risky:state.risky};
    text=count===6?'All six scenarios solved.':'Correct. The next scenario is ready.';
  }
  return {state,text};
}

const positions = {
  map:['board','map'],restore:['desk','eraser','danger'],unstage:['box','hand','desk'],
  amend:['old','retake','new'],reset:['rail','dial','box','desk'],
  revert:['shared','mirror','new'],rescue:['ghost','trail','rail'],
};
export function undoPicture(s,command='',ok=true) {
  const show = positions[s.scenario];
  const edges = (s.scenario==='reset' ? [['rail','dial'],['dial','box'],['dial','desk']] : show.slice(1).map((to,i)=>[show[i],to]))
    .map(([from,to])=>({from,to,route:'straight'}));
  const badges={};
  if(show.includes('desk')) badges.desk={text:shortStatus(s).filter(line=>line[1]==='M').length+' edited',tone:'amber'};
  if(show.includes('box')) badges.box={text:s.staged.size+' staged',tone:'green'};
  if(show.includes('rail')) badges.rail={text:'HEAD '+s.head,tone:'green'};
  if(show.includes('new')) badges.new={text:s.head,tone:'green'};
  if(show.includes('dial')) badges.dial={text:s.mode,tone:s.mode==='hard'?'red':'green'};
  const stamp=command?[{node:show[1],effect:ok?(s.scenario==='amend'?'flash':'pop'):'shake'}]:[];
  return {show,edges,badges,stamp,ghost:s.scenario==='amend'&&s.head!==s.original?['old']:s.scenario==='rescue'&&!done.rescue(s)?['ghost']:[]};
}
