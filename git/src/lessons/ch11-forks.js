import { forkTasks,forkMetrics,demoPR } from '../interactive/fork-tasks.js';
import { forkStart,forkRun,feature,forkURL,upstreamURL } from '../sim/fork-sim.js';
import { LEGEND,term } from './_kit.js';

const node=(kind,label,sx,sy=55,sub)=>({kind,label,sub,x:(sx/29.44+sy/17)/2,y:(sy/17-sx/29.44)/2});
const nodes={
 upstream:node('upstreamHouse','Upstream',-205,50,'inkwell-org/inkwell'),
 fork:node('forkHouse','Ada’s fork',0,125,'ada/inkwell'),
 laptop:node('desk','Ada’s laptop',205,50,'Local clone'),
 copy:node('copyBeam','Copy history',-100,-97),bridges:node('twoBridges','Two remotes',105,-97),
 meter:node('behindMeter','Fork sync',-100,-97),proposal:node('crossEnvelope','Pull request',-100,-97),
 key:node('maintainerKey','Maintainer edits',105,-97),board:node('noticeBoard','Project guide',-100,-97),
 tags:node('labelTags','Issue labels',105,-97),rail:node('historyRail','Commit history',0,-127),
};
const routes={
 denied:['laptop','upstream','Push denied'],copy:['upstream','fork','Fork'],clone:['fork','laptop','Clone'],
 address:['laptop','upstream','Read upstream'],fetch:['upstream','laptop','Fetch'],publish:['laptop','fork','Push'],
 web:['upstream','fork','Update branch'],pull:['fork','laptop','Pull'],pr:['fork','upstream','Open PR'],
 read:['upstream','laptop','Read guide'],claim:['laptop','upstream','Claim issue'],
};
const extras=[[],['copy'],['bridges'],['meter'],['proposal','key'],['board','tags'],['rail']];
export function forkPicture(index,s,route,ok=true){
 const [from,to,label]=routes[route]??routes.address;
 const extra=extras[index];
 const lanes=route==='denied'?'off':undefined;
 return {illustrated:true,syncLayout:true,show:['upstream','fork','laptop',...extra],edges:[{from,to,label,style:lanes,route:'straight',heads:ok?'end':'none'}],
  items:ok&&route&&route!=='address'?[{id:'fork-transfer',from,to,label,look:['copy','clone','fetch','publish','web','pull'].includes(route)?'photo':'sheet',at:100,dur:1150}]:[],
  badges:{[extra[0]??to]:{text:!ok?'Blocked':s.closed?'Merged':label,tone:!ok?'red':s.closed?'green':'amber'}},
  stamp:route?[{node:to,effect:ok?'pop':'shake'}]:[],states:{},
 };
}
export const routeFor=command=>{
 if(command==='fork create')return 'copy';
 if(command==='fork sync')return 'web';
 if(command==='fork pr'||command==='fork merge'||command==='fork review')return 'pr';
 if(command?.startsWith('git clone'))return 'clone';
 if(command?.startsWith('git fetch'))return 'fetch';
 if(command?.startsWith('git push origin --delete')||command?.startsWith('git branch -'))return 'pull';
 if(command?.startsWith('git push upstream'))return 'denied';
 if(command?.startsWith('git push'))return 'publish';
 if(command?.startsWith('git pull'))return 'pull';
 return 'address';
};
const run=(s,command,data)=>forkRun(s,command,data).state;
const execute=(state,commands)=>commands.reduce((s,cmd)=>run(s,cmd),state);
function frame(index,label,caption,state,command='',route=routeFor(command),fields){
 const result=command?forkRun(state,command,fields):{state,output:[],ok:true};
 return {...forkPicture(index,result.state,route,result.ok),beatLabel:label,caption,metrics:forkMetrics(result.state),
  panels:[term(command?[(command.startsWith('git ')?'$ ':'# ')+command,...result.output,'# Simplified offline example. Wording may vary.']:['# '+caption],{title:'Offline Git and GitHub'})]};
}
const blank=forkStart(),withFork=run(blank,'fork create'),clone=run(withFork,'git clone '+forkURL);
const pending=forkStart(3),fetched=run(pending,'git fetch upstream'),updated=run(fetched,'git merge upstream/main');
const ready=forkStart(4),publish='git push -u origin '+feature,branch='git switch -c '+feature+' upstream/main';
const published=execute(ready,['git fetch upstream',branch,'git commit -s -m "Fix headings with emoji"','fork test',publish]);
const opened=run(published,'fork pr',demoPR(published));
const reviewed=execute(opened,['fork run-checks','fork review']);
const revised=execute(reviewed,['git commit -s -m "Add regression test"','fork test',publish,'fork run-checks']);
const merged=run(revised,'fork merge');
const cleaned=execute(merged,['fork sync','git switch main','git pull','git push origin --delete '+feature,'git branch -D '+feature]);
const rows=[
 ['Overview','Fix a bug in a project you don’t own',['Emoji headings break in notes-app’s Markdown library.','Ada needs a fork, her copy of the library on GitHub.'],'Ask Lin to merge the fix upstream.',[
  frame(0,'The heading link breaks','Ada finds issue #48 in the fictional Inkwell library.',blank,'','read'),
  frame(0,'The upstream gate is locked','Ada can read upstream. She cannot push directly.',blank,'git push upstream main'),
  frame(0,'Make a contribution','Fork and clone first. Push to your fork, then open a cross-fork pull request.',withFork,'','copy'),
  frame(0,'Lin accepts the fix','The change lands upstream and closes issue #48.',revised,'fork merge'),
 ]],
 ['Fork vs clone','Copy on GitHub or on your laptop',['A fork is a hosted copy with a link to its parent.','A clone is your local copy and keeps commit history.'],'Clone your fork so origin points to a repository you can push to.',[
  frame(1,'Copy on GitHub','The fork is created on the server. Ada’s laptop is untouched.',blank,'fork create'),
  frame(1,'Clone the fork','Git copies history to the laptop and sets origin.',withFork,'git clone '+forkURL),
  frame(1,'Inspect origin','Both origin URLs point to ada/inkwell.',clone,'git remote -v','address'),
 ]],
 ['upstream','Keep a line to the original',['Origin names Ada’s fork. Upstream is the conventional name for Lin’s repository.','A remote is a saved address.'],'You can fetch upstream without having permission to push.',[
  frame(2,'Upstream has new work','Lin’s main has advanced. Ada must fetch to see it locally.',forkStart(2),'','read'),
  frame(2,'Add a second remote','Register the original repository’s URL under upstream.',forkStart(2),'git remote add upstream '+upstreamURL),
  frame(2,'Read both addresses','Git shows fetch and push URLs for both remotes.',run(forkStart(2),'git remote add upstream '+upstreamURL),'git remote -v','address'),
 ]],
 ['Sync a fork','Catch up with the original',['Fetch downloads objects and updates upstream/main. Merging then advances local main.','Push main to update your fork.'],'Keep personal commits on a feature branch. A diverged fork may require manual integration.',[
  frame(3,'Fetch Lin’s commits','Only the upstream mirror moves during fetch.',pending,'git fetch upstream'),
  frame(3,'Advance local main','Local main can fast-forward because it has no separate commits.',fetched,'git merge upstream/main','fetch'),
  frame(3,'Update the fork','Push the synchronized main to origin.',updated,'git push origin main'),
  frame(3,'Update branch on GitHub','Sync fork fast-forwards the hosted copy. Pull separately to update the laptop.',pending,'fork sync'),
  frame(3,'Web sync has limits','Sync fork can fast-forward. Discarding fork-only commits loses work.',{...pending,fork:[...pending.fork,'3ed71c8']},'fork sync'),
 ]],
 ['PR from a fork','Propose your change upstream',['Base is the project receiving the fix. Head is your fork’s feature branch.','Push review updates to the same branch.'],'Allow edits by maintainers lets eligible maintainers update your head branch.',[
  frame(4,'Publish the fix','Ada pushes the feature commit with its sign-off to her fork.',published,'','publish'),
  frame(4,'Compare across forks','The request travels from Ada’s fork to Lin’s project.',published,'fork pr','pr',demoPR(published)),
  frame(4,'Respond to Lin','Lin requests a test. Ada pushes a revision and checks pass.',revised,'','publish'),
  frame(4,'Squash and merge','Lin merges one commit into upstream main. Issue #48 closes.',revised,'fork merge'),
 ]],
 ['Contributing','Be a good open-source guest',['Read the project guide before claiming an issue.','Check whether someone is already assigned.'],'Send vulnerabilities through the private channel in SECURITY.md.',[
  frame(5,'Read the notice board','Read the README, contribution guide, conduct rules, license and security policy.',blank,'','read'),
  frame(5,'Choose an available issue','Filter good first issue tickets. Skip assigned or closed tickets.',blank,'fork filter','read'),
  frame(5,'Sign off your commit','This project requires a Signed-off-by trailer. It is separate from a cryptographic signature.',execute(ready,['git fetch upstream',branch]),'git commit -s -m "Fix issue #48"','claim'),
 ]],
 ['Recap','The fork contribution routine',['Read, fork, clone and fetch. Build the fix on a fresh branch.','Ship the tested change through review, then clean up.'],'Next, tidy your branch history with rebase.',[
  frame(6,'Start from current upstream','Fetch upstream and branch from the latest main.',ready,'git fetch upstream'),
  frame(6,'Review the contribution','Push the feature and keep updating the same request.',opened,'','pr'),
  frame(6,'Sync and clean up','After merge, sync the fork and remove the finished feature branch.',cleaned,'','pull'),
 ]],
];
export default {forks:{subtitle:'Help Ada fix a heading bug in the fictional Inkwell project.',level:'Intermediate',minutes:28,nodes,legend:LEGEND,
 metrics:[{id:'map',label:'Contribution map',icon:'folder'},{id:'fork',label:'Fork main',icon:'layers'},{id:'branch',label:'Local branch',icon:'terminal'}],
 learn:rows.slice(1,6).map(([text],i)=>({text,at:i+1})),
 steps:rows.map(([short,title,body,text,frames],i)=>({short,title,body,callout:{type:'key',text},tag:i===0?'setup':i===6?'recap':'technique',
 try:forkTasks[i],...frames[0],reveal:frames.slice(1).map((frame,j)=>({...frame,after:(j+1)*Math.min(2200,Math.floor(6600/(frames.length-1)))}))})),
}};
