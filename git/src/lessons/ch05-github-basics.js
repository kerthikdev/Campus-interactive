import { githubTasks,githubPicture } from '../interactive/github-tasks.js';
import { createRepo, githubState, repoPage } from '../sim/github-sim.js';
import { LEGEND,term } from './_kit.js';

const place=(kind,p,y,label)=>({kind,x:(p/29.44+y/17)/2,y:(y/17-p/29.44)/2,label});
const nodes={
 laptop:place('desk',-320,75,'Ada’s laptop'),online:place('githubRooms',320,35,'GitHub'),
 sam:place('undoShared',0,150,'Sam'),toolbox:place('tray',-280,35,'Git toolbox'),
 browser:place('githubWindow',-320,35,'Mini browser'),starter:place('githubStarter',0,45,'Starter files'),
 window:place('githubWindow',-320,45,'Public window'),lock:place('githubLock',0,45,'Private door'),
 guest:place('nameStickers',320,45,'Guest list'),hotspot:place('githubHotspot',0,45,'Tour stop'),
 checklist:place('caseBoard',-320,35,'Launch checklist'),
};
const arrow=(from,to,label)=>({from,to,label,route:'straight'});
const move=(from,to,label)=>[{id:'copy',from,to,label,look:'photo',at:150,dur:1200}];
const frame=(task,beatLabel,caption,details={})=>({
 illustrated:true,beatLabel,caption,...githubPicture(task.start()),
 metrics:{cmd:'Offline simulation',where:'notes-app',commits:8},
 panels:[term(['# '+caption],{title:'Simplified GitHub view'})],...details,
});
const [overview,sort,create,visibility,tour,recap]=githubTasks;
const emptyRepo = createRepo(githubState(), { name: 'notes-app' }).repo;
const pushSetup = repoPage(emptyRepo, emptyRepo.owner).setup[1];
const rows=[
 ['Overview','Keep another copy',['Ada’s album lives on her laptop.','An online copy lets Sam read the project if Ada grants access.'],'GitHub can hold a separate copy of saved work.',overview,[
  frame(overview,'Only one copy','Coffee spills on Ada’s laptop. Sam has no copy.',{show:['laptop','sam'],stamp:[{node:'laptop',effect:'shake'}],ghost:['laptop']}),
  frame(overview,'Share a copy','The cloud copy survives, and Sam can read it.',{edges:[arrow('laptop','online','Copy')],items:move('laptop','online','Saved history')}),
  frame(overview,'Sam gets the project','Sam receives the saved history from GitHub.',{show:['online','sam'],edges:[arrow('online','sam','Read')],items:move('online','sam','Repository')}),
 ]],
 ['Git vs GitHub','The tool and the place',['Git saves versions locally. A commit works offline.','GitHub hosts Git repositories and adds collaboration tools.'],'GitLab and Bitbucket can host Git repositories too.',sort,[
  frame(sort,'Save offline','Git can save a photo while Wi-Fi is off.',{show:['toolbox'],stamp:[{node:'toolbox',effect:'seal'}]}),
  frame(sort,'Work together','GitHub adds pull requests, issues, and Actions. Topic 7 covers push and pull.',{edges:[arrow('toolbox','online','Push and pull')],items:move('toolbox','online','Saved history')}),
 ]],
 ['Create repository','Open a new album room',['A repository holds project files and their history.','Starter files create a first commit. An empty repository has no commits.'],'Use an empty repository when pushing your existing history.',create,[
  frame(create,'Create a new repository','GitHub converts “notes app” to “notes-app”.',{show:['browser','online'],edges:[arrow('browser','online','Create repository')],stamp:[{node:'browser',effect:'pop'}],metrics:{cmd:'Create repository',where:'Setting up',commits:0}}),
  frame(create,'Starter files','README, ignore rules, and a license can create one initial commit.',{edges:[arrow('starter','online','Initial commit')],items:move('starter','online','Starter files'),metrics:{cmd:'Create repository',where:'Initialized',commits:1}}),
  frame(create,'Quick setup','Leave starter files unchecked for Ada’s eight local commits.',{show:['browser','online'],edges:[arrow('online','browser','Quick setup')],stamp:[{node:'online',effect:'pop'}],metrics:{cmd:'Create repository',where:'Empty',commits:0},panels:[term(['# Offline example', '# '+pushSetup.heading, ...pushSetup.lines.map(line=>'$ '+line)],{title:'Simplified GitHub view'})]}),
 ]],
 ['Visibility','Choose who can see it',['Anyone can read a public repository. Only authorized users can push.','A private repository also limits who can read it.'],'Keep credentials out of Git. Public repositories can be scanned for secrets.',visibility,[
  frame(visibility,'Public window','A stranger can see the project. The stranger cannot push.',{show:['window'],badges:{window:{text:'Public · read access',tone:'green'}}}),
  frame(visibility,'Private door','The project becomes private. Invite Sam and wait for him to accept.',{show:['lock','guest'],edges:[arrow('lock','guest','Invite')],badges:{lock:{text:'Private',tone:'green'},guest:{text:'Sam accepted',tone:'green'}},items:move('lock','guest','Invitation')}),
 ]],
 ['Repo page tour','Find your way around',['The Code tab lists files, branches, and commits.','The repository owner can manage access in Settings.'],'The clone menu gives you HTTPS and SSH addresses.',tour,[
  ...[['Browse Code','Find the default branch, the latest caption, and the commit count.'],
   ['Read the files','Each file shows a last change. Read the README and license for context.'],
   ['Find Settings','Find clone addresses under Code. Manage access under Settings.']]
   .map(([label,caption])=>frame(tour,label,caption,{show:['browser','hotspot'],edges:[arrow('hotspot','browser',label)],stamp:[{node:'hotspot',effect:'pop'}]})),
 ]],
 ['Recap','Give the project a home',['Choose a name, visibility, and starter files.','Invite Sam if he needs access. Then check the repository page.'],'Next, learn to connect securely before you push.',recap,[
  frame(recap,'Check the launch list','Review what you created and who can use it.',{show:['checklist','online'],stamp:[{node:'checklist',effect:'seal'}]}),
  frame(recap,'Ready for the next step','The repository is ready. Ada still needs to connect and push.',{show:['checklist','online','sam'],edges:[{...arrow('checklist','online','Setup complete'),heads:'none'},{...arrow('online','sam','Access ready'),style:'off'}]}),
 ]],
];
export default {'github-basics':{
 subtitle:'Give Ada and Sam a shared home for notes-app.',minutes:18,level:'Beginner',nodes,legend:LEGEND,
 metrics:[{id:'cmd',label:'Action',icon:'terminal'},{id:'where',label:'Repository',icon:'folder'},{id:'commits',label:'Photos',icon:'layers'}],
 learn:['Tell Git and GitHub apart','Create the right repository','Manage repository access','Find files and clone URLs'].map((text,i)=>({text,at:i+1})),
 steps:rows.map(([short,title,body,text,task,frames],i)=>({short,title,body,tag:i===0?'setup':i===5?'recap':'technique',
  callout:{type:i===3?'warn':'key',text},try:task,...frames[0],reveal:frames.slice(1).map((item,j)=>({...item,after:(j+1)*2500}))})),
}};
