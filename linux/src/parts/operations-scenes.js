import { draw } from './worlds.js';
import { specializedStorageScene } from './storage-scenes.js';
import { networkingScene } from './networking-visuals.js';
import { sshScene } from './ssh-visuals.js';
import { scriptingScene } from './scripting-visuals.js';
import { schedulingScene } from './scheduling-visuals.js';
import { logsScene } from './logs-visuals.js';
import { monitoringScene } from './monitoring-visuals.js';
import { firewallScene } from './firewall-visuals.js';
import { bootScene } from './boot-visuals.js';
import { securityScene } from './security-visuals.js';
import { backupScene } from './backup-visuals.js';
import { swapScene } from './swap-visuals.js';
import { kernelScene } from './kernel-visuals.js';
import { textScene } from './text-visuals.js';
import { envScene } from './env-visuals.js';
import { troubleshootingScene } from './troubleshooting-visuals.js';
import { namespacesScene } from './namespaces-visuals.js';
import { webserverScene } from './webserver-visuals.js';
import { cgroupsScene } from './cgroups-visuals.js';
import { containersScene } from './containers-visuals.js';
import { automationScene } from './automation-visuals.js';
import { ramp, tell } from './art.js';

const ink = '#24374a', paper = '#fffaf0', gold = '#ffdf94', mint = '#a9e6c9', rose = '#ffb4a9';
const beat = 4700;
const palettes={
  storage:['#dce9e3','#a7cbbd','#9cb8aa','#779c8a'],
  network:['#dceaf7','#acc9e6','#9ebcda','#7498b8'],
  security:['#e4e6f6','#c4c5e3','#aaaed2','#8588b9'],
  runtime:['#e1edf0','#afd3d9','#9bbec6','#739ca7'],
  automation:['#f5e7cf','#e4cb9e','#d9c0a0','#bc9f76'],
  default:['#deecf9','#b0cde1','#a8becf','#869cb6'],
};
const themes={
  disks:'storage',filesystems:'storage',lvm:'storage',swap:'storage',backup:'storage',
  networking:'network',ssh:'network',webserver:'network',
  security:'security',firewall:'security',namespaces:'security',cgroups:'security',containers:'security',
  services:'runtime',logs:'runtime',monitoring:'runtime',boot:'runtime',kernel:'runtime',troubleshooting:'runtime',
  packages:'automation',scripting:'automation',scheduling:'automation',text:'automation',env:'automation',automation:'automation',
};
function hotspot(k,g,index,label,description) {
  k.info(g,label,description);
  (g.g??g).dataset.explorePhase=String(index);
}


function icon(D, g, name, blocked) {
  if (blocked) {
    D.O(g, 0, 0, 37, rose);
    D.L(g, 'M-14 -14L14 14M-14 14L14 -14', ink, 7);
  } else if (/HTTP|Ready|Configured|Loaded|^Active$|^OK$/.test(name)) {
    D.O(g, 0, 0, 37, mint);
    D.L(g, 'M-18 0L-5 13L19 -14', ink, 7);
  } else if (/package|\.deb|npm|pip|install|nginx-common/i.test(name)) {
    D.P(g, 'M-40 -22L0 -41L40 -22V22L0 42L-40 22Z', 'amber');
    D.L(g, 'M-40 -22L0 -2L40 -22M0 -2V42M-20 -32L20 -12V4', ink);
  } else if (/files|\.txt|\.conf|unit|index|\.json|record|release/i.test(name)) {
    D.paper(g, 60, 76, 'white', 4);
  } else if (/disk|partition|block|volume|extent|swap|inode|capacity|filesystem|storage|mount|lvm/i.test(name)) {
    D.R(g,-46,-31,92,62,'steel',8);
    D.O(g,-10,0,24,'white',22);
    D.O(g,-10,0,7,'dark');
    D.L(g,'M15 5L31 19L15 25',ink,5);
    D.O(g,35,-18,5,mint);
  } else if (/kernel|cpu core|syscall|processor|module/i.test(name)) {
    D.R(g,-38,-38,76,76,'dark',7);
    D.R(g,-24,-24,48,48,'amber',4);
    for (let i=-27;i<=27;i+=18) { D.L(g,'M'+i+' -38v-9M'+i+' 38v9M-38 '+i+'h-9M38 '+i+'h9',ink,4); }
    D.O(g,0,0,9,'white');
  } else if (/interface|gateway|route|router|dns|network|address|subnet|socket|packet|link|ssh|port|eth\d|enp\w|wlan/i.test(name)) {
    D.R(g,-23,-35,46,38,'blue',7);
    D.L(g,'M0 6V20M-34 20H34M-34 20V30M34 20V30',ink,4);
    [-34,34].forEach(x=>D.R(g,x-13,30,26,15,'steel',4));
    [-12,0,12].forEach(x=>D.O(g,x,-14,4,mint));
  } else if (/firewall|policy|rule|permission|deny|security|selinux|apparmor|trust|key/i.test(name)) {
    D.P(g,'M0 -43L38 -30V2Q29 25 0 43Q-29 25 -38 2V-30Z','teal');
    D.L(g,'M-16 0L-5 12L18 -14',ink,6);
  } else if (/container|namespace|cgroup|image|slice|scope|runtime/i.test(name)) {
    D.R(g,-48,-36,96,72,'navy',8);
    [-27,13].forEach(x=>D.R(g,x-13,-21,26,42,'blue',4));
    D.L(g,'M-27 -14V14M13 -14V14',ink,4);
    D.O(g,36,-25,5,mint);
  } else if (/cpu|memory|load|latency|metrics|pressure|monitor|queue|available/i.test(name)) {
    D.R(g,-48,-34,96,68,ink,7);
    D.L(g,'M-37 19H38M-37 -20V19','#8197ad',2);
    D.L(g,'M-31 8L-18 -3L-4 7L8 -18L22 -7L36 -16',mint,4);
  } else if (/log|journal|config|report|archive|manifest|profile|script|file|\.txt|\.conf/i.test(name)) {
    D.paper(g,60,76,'white',4);
  } else if (/cron|timer|clock|time|schedule|boot/i.test(name)) {
    D.O(g,0,0,40,'white');
    D.L(g,'M0-25V0L20 10',ink,5);
    for(let x=0;x<4;x++)D.O(g,Math.cos(x*Math.PI/2)*31,Math.sin(x*Math.PI/2)*31,3,'teal');
  } else if (/nginx|systemd|port|stage|PID|queue/i.test(name)) {
    for (const y of [-34, 2]) {
      D.R(g, -45, y, 90, 32, 'steel', 6);
      D.O(g, -28, y + 16, 6, mint);
      D.L(g, 'M0 ' + (y + 16) + 'h32', ink, 5);
    }
  } else {
    D.R(g, -48, -34, 96, 66, ink, 7);
    D.L(g, 'M0 32V42M-24 42H24', ink, 5);
    if (name === 'Browser') {
      D.R(g, -40, -26, 80, 50, paper);
      D.L(g, 'M-39 -12H39M-27 0H22M-27 11H6', ink);
    } else D.L(g, 'M-25 -14L-12 -1L-25 12M-4 12H20', mint, 5);
  }
}

function flow({ D, w, k, part }, [kind, a, b, c, flag]) {
  const state=kind==='state', blocked=flag==='blocked', labels=[a,b,c];
  const positions=[-212,0,212], railY=114;
  // A single connected scene: three physical stations share one animated path.
  D.L(w,'M-258 '+railY+'H258',ink,4);
  D.L(w,'M-258 '+(railY+8)+'H258','#a1aeb8',3);
  const nodes=labels.map((label,i)=>{
    const g=D.g(w,positions[i],-26);
    const halo=D.O(g.g,0,-4,64,'white',59);
    halo.style.opacity='.78';
    const base=D.O(g.g,0,48,70,'steel',15);
    D.R(g.g,-56,38,112,11,'steel',5);
    const object=D.g(g.g,0,-8);
    icon(D,object.g,label,blocked&&i===2);
    const marker=D.pill(g.g,0,-88,state?['BEFORE','ACTION','AFTER'][i]:['SOURCE','OPERATION','RESULT'][i],{size:'head',tone:ink,colour:paper});
    const name=D.pill(g.g,0,77,label,{size:label.length>17?'head':label.length>13?'lg':'xl',tone:paper,colour:ink});
    hotspot(k,g,i,label,(state?['Starting state: ','Operation: ','Result: '][i]:['Origin: ','Action: ','Destination: '][i])+label+'. '+part.key);
    // Status markers live on the common rail, below the device labels.
    const station=D.O(w,positions[i],railY,8,'steel');
    return {object,halo,base,station,marker,name};
  });
  for(let i=0;i<2;i++){
    const x=(positions[i]+positions[i+1])/2;
    D.L(w,'M'+(x-14)+' '+(railY-20)+'h28m-8 -7l8 7l-8 7',ink,2);
  }
  const token=D.ball(w,12,blocked?'red':'teal');
  const trail=[D.ball(w,4,'teal'),D.ball(w,3,'teal')];
  const operator=D.bot(w,'teal');
  return [labels.map((v,i)=>(state?['Before','Action','After'][i]:['Origin','Operation','Result'][i])+' · '+v),(phase,t)=>{
    const n1=ramp(t,beat-1500,beat+300),n2=ramp(t,2*beat-1500,2*beat+300);
    const x=positions[0]+(positions[1]-positions[0])*(n1+n2);
    const moving=(n1>0&&n1<1)||(n2>0&&n2<1);
    nodes.forEach(({object,halo,base,station,marker,name},i)=>{
      const selected=i===phase,arrived=i<=phase;
      const appear=ramp(t,Math.max(0,i*beat-250),i*beat+650);
      D.paint(halo,selected?(blocked&&i===2?rose:mint):paper);
      D.paint(base,selected?'teal':'steel');
      D.paint(station,arrived?'teal':'steel');
      D.paint(marker.r,selected?ink:'#718092');
      D.paint(name.r,selected?gold:paper);
      const move=selected?Math.sin(appear*Math.PI)*7:0;
      object.move(0,-8-move,selected?.93+.12*appear:1);
    });
    if(state){
      k.vis(token,0);trail.forEach(dot=>k.vis(dot,0));
      operator.move(x,railY+12,.48);
      operator.walk(moving?t/85:0);
      operator.arms(phase===1?-15:0,phase===2?20:0);
      operator.mood(blocked&&phase===2?'#ffa88f':mint);
      k.vis(operator,1);
    }else{
      k.vis(operator,0);
      token.move(x,railY);
      trail.forEach((dot,i)=>{dot.move(x-(i+1)*16,railY);k.vis(dot,moving?.6-i*.15:0)});
      k.vis(token,1);
      if(blocked&&phase===2)D.paint(token.g.querySelector('ellipse'),'red');
    }
    k.look=moving?x:positions[phase];
  }];
}

function records({D,w,k,part}, [, ...rows]) {
  const fields = rows.map((row,i)=>{
    const [name,value] = row.split('|');
    const g = D.g(w,0,-92+i*100);
    const bg = D.R(g.g,-290,-39,580,78,paper,12);
    D.O(g.g,-252,0,19,ink);
    D.X(g.g,-252,6,String(i+1),'lg');
    D.X(g.g,-214,7,name,'xl',ink,'start');
    const result = D.X(g.g,260,7,value,'xl',ink,'end');
    const scan=D.R(g.g,-287,-34,6,68,'teal',3);
    hotspot(k,g,i,name,name+': '+value+'. '+part.key);
    return {bg,result,scan};
  });
  return [rows.map(row=>row.replace('|',' → ')),(phase,t)=>fields.forEach(({bg,result,scan},i)=>{
    D.paint(bg,phase===i?gold:paper);
    k.vis(result,ramp(t,i*beat,i*beat+650));
    k.vis(scan,i<=phase?1:0);
  })];
}

function tree({D,w,k,part}, [,root,left,right]) {
  D.L(w,'M0 -58V-8H-155V52M0 -8H155V52',ink,4);
  const boxes = [root,left,right].map((label,i)=>{
    const g = D.g(w,[0,-155,155][i],i?94:-98);
    const bg = D.R(g.g,-139,-41,278,82,paper,12);
    D.X(g.g,0,6,label,'xl',ink);
    hotspot(k,g,i,label,(i===0?'Root: ':'Connected node: ')+label+'. '+part.key);
    return bg;
  });
  const dot = D.ball(w,9,'teal');
  return [[root,root+' → '+left,root+' → '+right],(phase,t)=>{
    boxes.forEach((bg,i)=>D.paint(bg,i===phase?gold:paper));
    const p = ramp(t,phase*beat,phase*beat+2300);
    k.vis(dot, phase?1:0);
    dot.move((phase===1?-155:155)*ramp(p,.2,.8),-57+49*ramp(p,0,.2)+60*ramp(p,.8,1));
    k.look=phase===1?-155:phase===2?155:0;
  }];
}

function switches({D,w,k,part}, [,command,before,after]) {
  D.R(w,-260,-130,520,56,ink,10);
  D.X(w,0,-96,'$ sudo systemctl '+command+' nginx','xl',mint);
  const toggles = ['Active now','Enabled at boot'].map((name,i)=>{
    const g = D.g(w,0,-12+i*104);
    D.R(g.g,-260,-42,520,84,paper,14);
    D.X(g.g,-230,6,name,'xl',ink,'start');
    const word = D.X(g.g,70,6,'','xl',ink);
    const track = D.R(g.g,125,-24,104,48,mint,24);
    const knob = D.ball(g.g,19,'white');
    hotspot(k,g,i===0?2:0,name,name+'. '+part.key);
    return t=>{
      const p = ramp(t,beat,beat+1200);
      const value = Number(before[i])*(1-p)+Number(after[i])*p;
      knob.move(149+56*value,0);
      D.paint(track,value>.5?mint:rose);
      word.set(value>.5?'ON':'OFF');
    };
  });
  return [['Check both settings',command+' nginx',before[0]===after[0]?'Only boot policy changed':'Only runtime changed'],(_,t)=>toggles.forEach(move=>move(t))];
}

const renderers = {route:flow,state:flow,list:records,tree,switch:switches};
const specialScenes = {networking:networkingScene,ssh:sshScene,scripting:scriptingScene,
  scheduling:schedulingScene,logs:logsScene,monitoring:monitoringScene,
  firewall:firewallScene,boot:bootScene,security:securityScene,
  backup:backupScene,swap:swapScene,kernel:kernelScene,text:textScene,env:envScene,troubleshooting:troubleshootingScene,
  namespaces:namespacesScene,webserver:webserverScene,cgroups:cgroupsScene,containers:containersScene,automation:automationScene};
function scene(k,part,topic) {
  const specialized = specialScenes[topic]?.(part,k) ?? specializedStorageScene(topic,part,k);
  if(specialized)return specialized;
  const D = draw(k), palette=palettes[themes[topic]??'default'];
  const w = D.world(palette[0],palette[1],palette.slice(2),157);
  D.R(w,-308,-207,616,56,ink,12);
  D.X(w,0,-173,part.label,'xl');
  const cap = D.cap();
  const [lines,paint] = renderers[part.visual[0]]({D,w,k,part},part.visual);
  const captions = lines.map((line,i)=>[i*beat,line]);
  return [15300,t=>{
    paint(Math.min(2,Math.floor(t/beat)),t);
    tell(cap,t,captions);
  },14300];
}

export function operationScenes(course,topic='') {
  return Object.fromEntries(course.steps.flatMap(step=>step.parts.map(part=>[part.scene,k=>scene(k,part,topic)])));
}
