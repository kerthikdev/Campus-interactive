import { historyTasks } from '../interactive/history-tasks.js';
import { gitCommand } from '../sim/git-sim.js';
import { breakingPhoto, historyDemo } from '../sim/history.js';
import { LEGEND, term } from './_kit.js';

const demo = historyDemo();
const bad = breakingPhoto.hash;
const edge = (from,to) => ({from,to,route:'straight'});
const transfer = (from,to,label) => [{id:'evidence',from,to,label,look:'photo',dur:1150,at:150}];
const point = (kind,x,y,label,sub) => ({kind,x:(x/29.44+y/17)/2,y:(y/17-x/29.44)/2,label,sub});
const nodes = {
  app:point('desk',0,25,'Search preview','notes-app'),
  rail:point('historyRail',-260,-30,'Timeline rail','Commit history'),
  board:point('caseBoard',260,25,'Case board'),
  funnel:point('historyFunnel',0,25,'Filter funnel'),
  result:point('photo',260,-30,'Matching photos'),
  open:point('openPhoto',105,15,'Open photo'),
  left:point('photo',-245,5,'Photo A'),
  table:point('lightTable',0,20,'Light table'),
  right:point('photo',245,5,'Photo B'),
  stickers:point('nameStickers',-220,5,'Line stickers','search.js'),
};
const chronology = demo.commits.map((photo,index)=>'p'+index);
const railCoords = [[-390,-42],[-234,-42],[-78,-42],[78,-42],[234,-42],[-78,128],[78,128],[390,-42]];
demo.commits.forEach((photo,index)=>{
  nodes['p'+index]={...point('photo',...railCoords[index],photo.hash,index===7?'HEAD → main':photo.author),
    description:[photo.msg,photo.author,photo.stamp.slice(0,10)].join(' · ')};
});
const ancestry = demo.commits.flatMap((photo,index)=>photo.parents.map(id=>edge('p'+demo.commits.findIndex(item=>item.hash===id),'p'+index)));
const frame = (beatLabel,caption,show,cmd='',details={}) => ({
  illustrated:true,beatLabel,caption,show,edges:[],states:{},badges:{},say:[],stamp:[],items:[],ghost:[],
  metrics:{cmd:cmd||'—',where:'notes-app',commits:8},
  panels:[term(cmd?['$ '+cmd,...gitCommand(demo,cmd).output]:['# '+caption],{title:'Example terminal'})],...details,
});
const lessons = [
  ['Overview','Find where search broke',['A commit is a saved photo of your project.','The album keeps who changed what, and when.'], 'Use the timeline to find the first broken photo.', [
    frame('Search stops','It worked on Friday. Now the search box returns no matches.', ['app','board'],'',{say:[{node:'app',text:'No search matches',tone:'red'}],stamp:[{node:'app',effect:'shake'}]}),
    frame('Look back','The album contains eight photos. Follow the rail to find the first broken one.', chronology,'',{edges:ancestry,stamp:[{node:'p7',effect:'pop'}]}),
  ]],
  ['log graph','Read the timeline',['Git log lists the photos, newest first.','Use --oneline for short entries and --graph to see parallel work.'], 'The side track joined back. Topic 8 explains branches.', [
    frame('Follow the graph','Follow the rails from older photos to the merge at HEAD.', chronology,'git log --oneline --graph --all',{edges:ancestry,stamp:[{node:'p7',effect:'pop'}]}),
    frame('Narrow the log','Filter by author and file to find Sam’s search changes.', ['rail','funnel','result'],'git log --oneline --author=Sam -- search.js',{edges:[edge('rail','funnel'),edge('funnel','result')],items:[{...transfer('rail','funnel','Unfiltered photos')[0],dur:750},{...transfer('funnel','result','Two matches')[0],id:'filtered',at:920,dur:720}]}),
  ]],
  ['show','Open one photo',['Git show opens one photo.','It reveals the caption, author, and changed lines.'], 'HEAD^ follows the first parent. HEAD~2 follows it twice.', [
    frame('Open the caption','Sam renamed the query parameter, but one lookup still asks for q.', ['rail','open'],'git show '+bad,{labels:{open:'Rename query param'},edges:[edge('rail','open')],items:transfer('rail','open','Open photo'),stamp:[{node:'open',effect:'flip',at:960}]}),
    frame('Look behind HEAD','HEAD^ opens the first parent of the current photo.', ['rail','open'],'git show HEAD^',{labels:{open:'First parent'},edges:[edge('rail','open')],items:transfer('rail','open','HEAD^'),stamp:[{node:'open',effect:'flip',at:960}]}),
    frame('Read the file','Add :search.js to read the whole file as it was in that photo.', ['open','stickers'],'git show '+bad+':search.js',{edges:[edge('open','stickers')],labels:{stickers:'Whole file'},stamp:[{node:'stickers',effect:'pop'}]}),
  ]],
  ['Compare commits','Compare two photos',['A diff lists what changed between two versions.','Put two photos on the light table to compare their contents.'], 'Git show opens one photo. Git diff compares two.', [
    frame('Count changed files','The stat view counts changed lines by file.', ['left','table','right'],'git diff HEAD~1..HEAD --stat',{edges:[edge('left','table'),edge('right','table')],labels:{left:'Before merge', right:'After merge'},stamp:[{node:'table',effect:'flash'}]}),
    frame('Isolate one change','Compare the breaking photo with its parent. Limit the result to search.js.', ['left','table','right'],'git diff '+bad+'^..'+bad+' -- search.js',{edges:[edge('left','table'),edge('right','table')],labels:{left:'Working search',right:'Broken search'},items:transfer('right','table','Changed line'),stamp:[{node:'table',effect:'flash'}]}),
  ]],
  ['blame','Find who last changed a line',['Git blame puts a name sticker on each line.','The sticker gives the last change’s photo, author, and date.'], 'Read the photo first. Blame shows the last change.', [
    frame('Zoom to the lookup','Read the stickers on lines 10–14. Sam last changed line 12.', ['stickers'],'git blame -L 10,14 search.js',{badges:{stickers:{text:'Line 12 · Sam',tone:'green'}},stamp:[{node:'stickers',effect:'pop'}]}),
    frame('Open the evidence','Use that sticker to open the photo before asking Sam about the change.', ['stickers','open'],'git show '+bad,{edges:[edge('stickers','open')],items:transfer('stickers','open','Line 12')}),
  ]],
  ['Recap','Close the case',['Use the log to narrow the timeline.','Open photos, compare them, and use blame to trace individual lines.'], 'Next, learn to undo a bad photo safely.', [
    frame('Pin the evidence','Sam changed q to query. Another lookup still asked for q.', ['rail','board'],'',{edges:[edge('rail','board')],items:transfer('rail','board',bad),badges:{board:{text:'Photo · line · person',tone:'green'}}}),
    frame('Investigate again','The README install line has a typo. Find the photo and author.', ['board','open'],'git log --oneline -- README.md',{edges:[edge('board','open')],items:transfer('board','open','New case')}),
  ]],
];

export default { history:{
  subtitle:'Investigate a broken search using the saved history of notes-app.',
  minutes:18,level:'Beginner',legend:LEGEND,nodes,
  metrics:[{id:'cmd',label:'Command',icon:'terminal'},{id:'where',label:'Evidence',icon:'folder'},{id:'commits',label:'Photos',icon:'layers'}],
  learn:[{text:'Filter the log',at:1},{text:'Open a photo',at:2},{text:'Compare versions',at:3},{text:'Trace a line',at:4}],
  steps:lessons.map(([short,title,body,key,frames],i)=>({
    short,title,body,tag:i===0?'setup':i===5?'recap':'technique',try:historyTasks[i],
    callout:{type:i===4?'warn':'key',text:key},...frames[0],
    reveal:frames.slice(1).map((entry,i)=>({...entry,after:(i+1)*2600})),
  })),
}};
