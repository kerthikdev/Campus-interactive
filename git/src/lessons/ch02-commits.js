import { commitTasks } from '../interactive/commits-tasks.js';
import { gitCommand } from '../sim/git-sim.js';
import { LEGEND, term } from './_kit.js';

const node = (kind, sx, sy, label, sub) => ({
  kind, x: (sx / 29.44 + sy / 17) / 2, y: (sy / 17 - sx / 29.44) / 2, label, sub,
});
const edge = (from, to) => ({ from, to, route:'straight' });
const moves = (from, to, label, look = 'sheet') => [{ id: 'transfer', from, to, look, label, dur:1200, at:150 }];
const readout = (label, caption, show, command, state, details = {}) => {
  const response = command ? gitCommand(state, command) : { output:[],state };
  const after=response.state;
  return {
    illustrated:true, beatLabel:label, caption, show, edges:[], states:{}, badges:{}, say:[], stamp:[], items:[], ghost:[], counter:['commits'],
    metrics:{ cmd:command || '—', where:after.staged.size + ' in box', commits:after.commits.length },
    panels:[term(command ? ['$ '+command, ...response.output, '# Simulated output. Git wording may vary by version.'] : ['# '+caption], {title:'Example terminal'})],
    ...details,
  };
};

const task = commitTasks;
const initial = task.map(item => item.start());
const apply = (state, ...commands) => commands.reduce((current, command) => gitCommand(current, command).state, state);
const ignored = initial[5];
const rules = { ...ignored, files:{...ignored.files,'.gitignore':{content:'node_modules/\n.env\n*.log\n',tracked:false}} };
const cleaned = apply(rules,'git rm --cached .env');
const partial = apply(initial[2],'git add -p app.js','y','n');
const routine = initial[6];
const routineStaged = apply(routine,'git add style.css');

const lessons = [
  ['Overview','One idea per photo','Think of an album with photos that tell one story each.','Put one idea in each commit, so Sam can undo one change without losing another.', 'Give each change its own photo.', [
    readout('Messy desk','The login fix, search draft, and local files need different treatment.', ['tryDesk','trySheet','tryJunk','trySecret'], '', initial[0]),
    readout('One big photo','One caption cannot explain all these changes.', ['tryDesk','tryBox','tryAlbum','tryPhoto'], '', initial[0], {
      edges:[edge('tryDesk','tryBox'),edge('tryBox','tryAlbum')],items:moves('tryBox','tryAlbum','Mixed changes','photo'),
      say:[{node:'tryPhoto',text:'What changed?',tone:'red'}], labels:{tryPhoto:'stuff'}, stamp:[{node:'tryPhoto',effect:'shake'}]}),
    readout('Two clear photos','Save the login fix and finished search separately. Keep local files out.', ['tryDesk','tryJunk','tryAlbum','tryFirst','trySecond'], '', initial[0], {
      edges:[edge('tryDesk','tryAlbum'),edge('tryAlbum','tryFirst'),edge('tryAlbum','trySecond')], labels:{tryFirst:'Fix login crash',trySecond:'Add search box'},
      badges:{tryJunk:{text:'Left out',tone:'amber'}}, states:{tryFirst:'ok',trySecond:'ok'},
      items:moves('tryDesk','tryAlbum','Search saved','photo')}),
  ]],
  ['status','Ask Git where everything is','Think of a lamp that lets you see what is on your desk.','Git status lists new files, desk edits, and changes ready in the box.', 'One file can have changes in both places.', [
    readout('Sweep the desk','The status lamp checks the desk and the box.', ['tryDesk','tryLamp','tryBox'], '', initial[1], { edges:[edge('tryLamp','tryDesk'),edge('tryLamp','tryBox')],stamp:[{node:'tryLamp',effect:'flash'}]}),
    readout('Read both columns','The first column describes the box. The second describes desk edits.', ['tryDesk','tryLamp','tryBox','tryAlbum'], 'git status --short', initial[1], {
      badges:{tryDesk:{text:'New + edited files',tone:'amber'},tryBox:{text:'Staged files',tone:'green'}},
      edges:[edge('tryLamp','tryDesk'),edge('tryLamp','tryBox')],
      say:[{node:'tryLamp',text:'app.js · MM',tone:'green'}]}),
  ]],
  ['add · add -p','Pack only the fix','Think of cutting one useful part from a sheet.','Git add packs the whole file. Git add -p lets you choose a chunk of changes.', 'Stage the login fix and leave the search draft on the desk.', [
    readout('Two separate edits','The sheet holds a login fix and an unfinished search.', ['tryDesk','trySheet','tryBox'], '', initial[2]),
    readout('Choose a chunk','Say yes to the fix and no to the draft.', ['trySheet','tryScissors','tryBox'], 'git add -p app.js', initial[2], {
      edges:[edge('trySheet','tryScissors'),edge('tryScissors','tryBox')],items:moves('tryScissors','tryBox','Login fix')}),
    readout('One chunk packed','The fix is staged. The draft remains a desk edit.', ['tryDesk','tryScissors','tryBox','trySheet'], 'git status --short', partial, {
      edges:[edge('trySheet','tryScissors'),edge('tryScissors','tryBox')],badges:{tryDesk:{text:'Search draft',tone:'amber'},tryBox:{text:'Login fix',tone:'green'}}}),
  ]],
  ['commit','Write a useful caption','Think of writing a note under an album photo.','Git commit saves the box as a photo. Its caption explains the change to Sam.', 'Start with an action and name the change.', [
    readout('Vague caption','A caption like “fix” gives Sam little to go on.', ['tryBox','tryCaption','tryAlbum'], '', initial[3], {say:[{node:'tryCaption',text:'Fix what?',tone:'amber'}]}),
    readout('Save the photo','A clear subject names the fix. A longer note can explain why.', ['tryBox','tryCamera','tryAlbum','tryCaption'],
      'git commit -m "Fix login crash when email is empty"',initial[3], {
      edges:[edge('tryBox','tryAlbum'),{...edge('tryCaption','tryCamera'),label:'Commit message',heads:'none'},{...edge('tryCamera','tryAlbum'),heads:'none'}],
      items:moves('tryBox','tryAlbum','Login fix','photo'), stamp:[{node:'tryCamera',effect:'flash'},{node:'tryBox',effect:'seal'}],
}),
  ]],
  ['diff · staged','Compare before you save','Think of glasses that highlight differences between two versions.','Git diff compares the desk and box. Git diff --staged compares the box and latest photo.', 'Review the box before you take the photo.', [
    readout('Desk versus box','Plain git diff shows the draft that remains on the desk.', ['tryDesk','tryGlasses','tryBox'], 'git diff', partial, {edges:[{...edge('tryDesk','tryGlasses'),heads:'none'},{...edge('tryGlasses','tryBox'),heads:'none'}]}),
    readout('Box versus photo','The staged comparison shows the login fix you are about to save.', ['tryBox','tryGlasses','tryAlbum'], 'git diff --staged', partial,{edges:[{...edge('tryBox','tryGlasses'),heads:'none'},{...edge('tryGlasses','tryAlbum'),heads:'none'}]}),
  ]],
  ['.gitignore','Keep local files out','Think of a packing list that says what stays home.','Git reads .gitignore for files it has never tracked. It still sees files already saved.', 'Revoke or rotate a leaked secret. The old photo still contains it.', [
    readout('Local files wait','The generated folder and demo settings belong on the desk.', ['tryDesk','tryJunk','trySecret'], '', ignored),
    readout('Block an add','The list blocks an untracked settings file.', ['tryIgnore','trySecret','tryBox'], 'git add .env', cleaned,
      {edges:[{...edge('trySecret','tryIgnore'),style:'off'},{...edge('tryIgnore','tryBox'),style:'off',heads:'none'}],stamp:[{node:'tryBox',effect:'shake'}],say:[{node:'trySecret',text:'Ignored',tone:'red'}]}),
    readout('Keep the file','Remove .env from the next photo while keeping the file on your desk.', ['tryDesk','trySecret','tryAlbum','tryBox'], 'git rm --cached .env', rules,{edges:[{...edge('trySecret','tryDesk'),label:'Keep file',heads:'none'},{...edge('tryBox','tryAlbum'),label:'Stage removal',heads:'none'}],badges:{trySecret:{text:'Still on disk',tone:'green'},tryBox:{text:'Removal staged',tone:'amber'}},stamp:[{node:'trySecret',effect:'pop'}]}),
  ]],
  ['Recap','The commit routine','Think of checking a box before closing it.','Check status, pack the change, compare the box, and save a photo with a caption.', 'Make one photo for the CSS fix and one for the README update.', [
    readout('Check the desk','Git status lists the CSS and README edits.', ['tryDesk','tryLamp','tryBox'], 'git status --short', routine),
    readout('Pack the fix','Stage the CSS fix. Leave the README edit on your desk.', ['tryDesk','tryBox'], 'git add style.css', routine,
      {edges:[edge('tryDesk','tryBox')],items:moves('tryDesk','tryBox','CSS fix')}),
    readout('Compare the box','Only the CSS fix belongs in this photo.', ['tryDesk','tryBox','tryGlasses','tryAlbum'], 'git diff --staged', routineStaged, {edges:[{...edge('tryBox','tryGlasses'),heads:'none'},{...edge('tryGlasses','tryAlbum'),heads:'none'}]}),
    readout('Save one idea','A clear caption names the CSS fix. The README edit stays on your desk.', ['tryBox','tryCamera','tryAlbum','tryCaption'],'git commit -m "Fix text color"',routineStaged, {items:moves('tryCamera','tryAlbum','CSS fix','photo'),stamp:[{node:'tryCamera',effect:'flash'}]}),
    readout('Check what remains','The CSS fix is saved. Status still lists the README update.', ['tryDesk','tryLamp','tryAlbum'], 'git status --short', apply(routineStaged,'git commit -m "Fix text color"'),{edges:[edge('tryLamp','tryDesk')],stamp:[{node:'tryLamp',effect:'flash'}]}),
  ]],
];

export default { commits: {
  subtitle:'Stage a focused change, review it, and give the commit a clear caption.',
  minutes:15, level:'Beginner', legend:LEGEND,
  metrics:[{id:'cmd',label:'Command',icon:'terminal'},{id:'where',label:'Changes',icon:'folder'},{id:'commits',label:'Photos',icon:'layers'}],
  nodes:{
    tryDesk:node('desk',-310,60,'Desk','Working folder'),
    tryBox:node('tray',0,60,'Box','Staging area'),
    tryAlbum:node('album',310,60,'Album','Repository'),
    tryLamp:node('lamp',-140,-145,'Status lamp'),
    tryScissors:node('scissors',175,-145,'Choose a chunk'),
    trySheet:node('sheet',-310,-145,'app.js'),
    tryCaption:node('caption',175,-145,'Commit caption'),
    tryGlasses:node('glasses',125,-145,'Compare'),
    tryIgnore:node('ignore',-160,-145,'.gitignore'),
    tryJunk:node('junk',-305,305,'node_modules/'),
    trySecret:node('doc',20,250,'.env','Demo settings'),
    tryCamera:node('camera',0,-145,'Camera'),
    tryPhoto:node('photo',310,-145,'One photo'),
    tryFirst:node('photo',190,-160,'Login fix'),
    trySecond:node('photo',430,-160,'Search box'),
  },
  learn:[
    {text:'Read Git status',at:1},{text:'Stage one chunk',at:2},{text:'Write a clear caption',at:3},
    {text:'Compare the desk and box',at:4},{text:'Keep local files out',at:5},
  ],
  steps:lessons.map(([short,title,first,second,key,frames],i)=>({
    short,title,body:[first,second],tag:i===0?'setup':i===6?'recap':'technique',
    callout:{type:i===5?'warn':'key',text:key},try:task[i],...frames[0],
    reveal:frames.slice(1).map((frame,index)=>({...frame,after:(index+1)*Math.min(2400,Math.floor(6900/(frames.length-1)))})),
  })),
} };
